export const routes = ['practice', 'learn/1', 'learn/2', 'learn/3', 'lab'] as const
export type Route = typeof routes[number]

export function parseRoute(hash: string): Route {
  return routes.find(route => hash === '#/' + route) ?? 'practice'
}

export function readRoute(): Route {
  const route = parseRoute(location.hash)
  if (location.hash !== '#/' + route) location.replace('#/' + route)
  return route
}

export function go(route: Route) {
  location.hash = '/' + route
}
