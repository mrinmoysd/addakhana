import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const hasUpstash =
  !!process.env.UPSTASH_REDIS_REST_URL &&
  !!process.env.UPSTASH_REDIS_REST_TOKEN;

// Lazy singleton — only created when Upstash credentials are present
let _register: Ratelimit | null = null;
let _login: Ratelimit | null = null;

function getRedis(): Redis {
  return new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL!,
    token: process.env.UPSTASH_REDIS_REST_TOKEN!,
  });
}

export function getRegisterRatelimit(): Ratelimit | null {
  if (!hasUpstash) return null;
  if (!_register) {
    _register = new Ratelimit({
      redis: getRedis(),
      limiter: Ratelimit.slidingWindow(5, "1 m"),
      prefix: "addakhana:register",
      analytics: false,
    });
  }
  return _register;
}

export function getLoginRatelimit(): Ratelimit | null {
  if (!hasUpstash) return null;
  if (!_login) {
    _login = new Ratelimit({
      redis: getRedis(),
      limiter: Ratelimit.slidingWindow(10, "15 m"),
      prefix: "addakhana:adminlogin",
      analytics: false,
    });
  }
  return _login;
}
