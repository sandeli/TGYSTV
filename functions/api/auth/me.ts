import {
  json,
  requireUser,
  touchSessionAndMaybeNotifyResume,
  type PagesContext,
} from '../../_lib/auth'

export const onRequest = async (context: PagesContext) => {
  if (context.request.method !== 'GET') return json({ error: 'Method Not Allowed' }, 405)
  const result = await requireUser(context)
  if (result instanceof Response) return result
  const { db, user } = result
  // 后台放久了再打开（免登录直进）时补发「再次打开」电报通知，后台执行不阻塞
  const touchPromise = touchSessionAndMaybeNotifyResume(db, context.request, user).catch(
    () => {},
  )
  if (typeof context.waitUntil === 'function') context.waitUntil(touchPromise)
  return json({
    user: {
      id: user.userId,
      username: user.username,
      role: user.role,
      isMaster: user.isMaster,
    },
  })
}
