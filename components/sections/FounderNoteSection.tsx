export function FounderNoteSection() {
  return (
    <section
      id="quick-chat"
      aria-labelledby="quick-chat-heading"
      className="section-spacing scroll-mt-24 border-b border-border bg-bg"
    >
      <div className="site-container">
        <div className="w-full max-w-[1000px] text-left">
          <h2
            id="quick-chat-heading"
            className="font-display text-[clamp(1.25rem,1.8vw,1.625rem)] font-normal leading-[1.28] tracking-[-0.02em] text-text"
          >
            A Quick Chat
          </h2>

          <div className="mt-6 space-y-5 text-sm leading-[1.72] text-text-muted sm:mt-7 sm:text-[15.5px]">
            <p>
              I built Orbit because I was tired of spending AI credits just to prepare a
              PDF, only to get unreliable answers after a few conversations. I wanted a
              better way to work with documents—one that doesn’t waste AI usage on
              processing and gives people more control over their information.
            </p>

            <p>
              Orbit is still evolving, and I won’t pretend it’s perfect. I’m building it,
              listening to feedback, and improving it step by step. If you’re a student,
              researcher, business owner, finance professional, or anyone who works with
              documents, I hope Orbit makes your work easier.
            </p>

            <p>Thank you for giving it a try.</p>
          </div>

          <p className="mt-8 text-sm italic text-text-subtle sm:mt-9 sm:text-[15px]">
            Nazmul Islam
          </p>
        </div>
      </div>
    </section>
  );
}
