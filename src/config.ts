// Things you, the author, fill in. Everything else in the app reads from here.
export const AUTHOR = {
  name: "Yushawn",
  email: "chenyuxiang9756@gmail.com",
}

/** The project on GitHub: the footer links here, and people are asked (once) to give it a star. */
export const REPO_URL = "https://github.com/YushawnChen/jd-collector"

/** Your Ko-fi page, e.g. "https://ko-fi.com/yourname". Leave "" until you have one. */
export const KOFI_URL = ""

/**
 * Payment QR codes: drop the images into src/assets/support/ named
 * wechat.png (or .jpg) and alipay.png (or .jpg). They are picked up on the next build.
 */
const qr = import.meta.glob("./assets/support/*.{png,jpg,jpeg,webp}", { eager: true, query: "?url", import: "default" }) as Record<string, string>
const find = (name: string) => Object.entries(qr).find(([p]) => p.includes(`/${name}.`))?.[1] ?? ""
export const WECHAT_QR = find("wechat")
export const ALIPAY_QR = find("alipay")
