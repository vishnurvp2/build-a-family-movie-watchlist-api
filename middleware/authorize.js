export function authorizeModification(req, res, next) {
  if (!req.user) {
    return res.status(403).json({error: 'Acess denied'});
  }

  const {role, id} = req.user;
  const {userId} = req.params;

  const isParent = role === 'parent';
  const isSelfChild = role === 'child' && String(userId) === String(id);

  if (!isParent && !isSelfChild) {
    return res.status(403).json({error: 'Access denied'});
  }
  next();
}