declare namespace Cloudflare {
  interface Env {
    DB?: D1Database;
    MENU_OWNER_EMAIL?: string;
    BUCKET?: R2Bucket;
    ADMIN_PASSWORD_HASH?: string;
    SESSION_SECRET?: string;
  }
}
