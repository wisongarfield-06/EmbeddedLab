export const themes = ['樱霞湖','芯片森林','星环夜航','夏日浅湾']
export const defaultTheme = 3

export function validTheme(value: unknown): number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= themes.length
    ? value : defaultTheme
}

// Resolve writes only after commit. One connection keeps rapid theme changes ordered.
export function openPreferences(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('embeddedlab-preferences', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('settings')
    request.onerror = () => reject(request.error)
    let blocked = false
    request.onblocked = () => { blocked = true; reject(new Error('blocked')) }
    request.onsuccess = () => {
      const db = request.result
      if (blocked) return db.close()
      db.onversionchange = () => db.close()
      resolve(db)
    }
  })
}

export function accessTheme(db: IDBDatabase, next?: number): Promise<number> {
  return new Promise((resolve, reject) => {
    const tx = db.transaction('settings', next === undefined ? 'readonly' : 'readwrite')
    const store = tx.objectStore('settings')
    const request = next === undefined ? store.get('theme') : store.put(next, 'theme')
    tx.onabort = () => reject(tx.error)
    tx.oncomplete = () => resolve(validTheme(next ?? request.result))
  })
}
