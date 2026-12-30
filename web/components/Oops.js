// The calm full-screen layout for "not found" and "something went wrong". Self-contained, so it works in error.js too.
const CSS = `
body { margin: 0; }
.oops { min-height: 100svh; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 48px 28px; text-align: center; color: #253038; font-family: "Atkinson Hyperlegible Next", system-ui, sans-serif; background: linear-gradient(180deg, rgba(251,246,240,0) 20%, #fbf6f0 62%), url("/images/bg13.jpg") center top / cover no-repeat, #fbf6f0; }
.oops-orb { width: 96px; height: 96px; margin-bottom: 24px; border-radius: 50%; display: grid; place-items: center; font-size: 44px; color: #3b6b4a; background: rgba(255,255,255,.8); animation: breathe 8s cubic-bezier(.45,0,.2,1) infinite; }
@keyframes breathe { 50% { transform: scale(1.1); } }
@media (prefers-reduced-motion: reduce) { .oops-orb { animation: none; } }
.oops h1 { margin: 0; font-family: "Lora", Georgia, serif; font-size: 28px; line-height: 1.2; font-weight: 600; text-wrap: balance; }
.oops p { max-width: 360px; margin: 10px 0 14px; color: #66707a; }
.oops a, .oops button { box-sizing: border-box; width: 100%; max-width: 360px; height: 52px; margin-top: 10px; display: flex; align-items: center; justify-content: center; border-radius: 999px; font: 700 15px/1 "Atkinson Hyperlegible Next", system-ui, sans-serif; text-decoration: none; cursor: pointer; background: #4f8560; border: 1px solid #4f8560; color: #fff; }
.oops a.quiet { background: #fff; border-color: #e7e2da; color: #253038; }
`;

export default function Oops({ icon, title, text, children }) {
  return (
    <main className="oops">
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className="oops-orb"><i className={`ph ph-${icon}`} aria-hidden="true" /></div>
      <h1>{title}</h1>
      <p>{text}</p>
      {children}
    </main>
  );
}
