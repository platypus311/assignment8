import jwt from 'jsonwebtoken';
import * as member from './member.js';

const COOKIE = 'token';
const MAX_AGE = 30 * 60 * 1000;
const cookieOptions = {httpOnly: true, sameSite: 'strict', path: '/'};

const unauthorised = (res) => {
  res.status(401).json({message: 'Unauthorised', status: 401});
};

/**
 * Exchange credentials for a JWT delivered in an HttpOnly cookie.
 * @param {object} req request
 * @param {object} res response
 */
export async function login(req, res) {
  const {email, password} = req.body;
  const user = await member.authenticate(email, password);
  if (!user) {
    unauthorised(res);
    return;
  }
  const token = jwt.sign({id: user.id}, process.env.SECRET, {
    expiresIn: MAX_AGE / 1000,
  });
  res.cookie(COOKIE, token, {...cookieOptions, maxAge: MAX_AGE});
  res.status(200).json({name: user.name});
}

/**
 * Clear the session cookie.
 * @param {object} req request
 * @param {object} res response
 */
export function logout(req, res) {
  res.clearCookie(COOKIE, cookieOptions);
  res.sendStatus(204);
}

/**
 * Middleware rejecting requests without a valid session cookie.
 * @param {object} req request
 * @param {object} res response
 * @param {(err?: object) => void} next next handler
 */
export async function check(req, res, next) {
  try {
    const {id} = jwt.verify(req.cookies[COOKIE], process.env.SECRET);
    req.user = await member.find(id);
  } catch {
    req.user = undefined;
  }
  if (!req.user) {
    unauthorised(res);
    return;
  }
  next();
}

/**
 * The currently authenticated member.
 * @param {object} req request
 * @param {object} res response
 */
export function me(req, res) {
  res.status(200).json({name: req.user.name});
}
