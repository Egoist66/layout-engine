export const appStyles = `


  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800&display=swap');

  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: Inter, system-ui, sans-serif; background: #0a0a0f; color: #e4e4e7; }

  .hero-title {
    font-size: clamp(2.5rem, 8vw, 5rem);
    font-weight: 800;
    line-height: 1.1;
    background: linear-gradient(135deg, #a78bfa, #60a5fa, #34d399);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
  }
  .hero-sub { font-size: 1.2rem; color: #a1a1aa; max-width: 600px; }
  .hero-cta {
    display: inline-block; padding: 14px 36px;
    background: linear-gradient(135deg, #7c3aed, #3b82f6);
    color: #fff; font-weight: 600; font-size: 1rem;
    border-radius: 12px; cursor: pointer; transition: .25s;
    border: none; text-decoration: none;
  }
  .hero-cta:hover { transform: translateY(-3px); box-shadow: 0 12px 40px rgba(124,58,237,.4); }

  .card {
    background: #14141f; border-radius: 16px; padding: 28px;
    border: 1px solid #1e1e2e; transition: .3s; cursor: default;
  }
  .card:hover {
    border-color: #7c3aed; transform: translateY(-6px);
    box-shadow: 0 20px 60px rgba(124,58,237,.15);
  }
  .card-icon { font-size: 2.2rem; margin-bottom: 12px; }
  .card-title { font-weight: 600; font-size: 1.15rem; margin-bottom: 8px; }
  .card-desc { color: #a1a1aa; font-size: .9rem; line-height: 1.6; }

  .counter {
    background: #14141f; border-radius: 20px; padding: 40px;
    border: 1px solid #1e1e2e; text-align: center;
  }
  .counter-num {
    font-size: 4rem; font-weight: 800;
    background: linear-gradient(135deg, #f59e0b, #ef4444);
    -webkit-background-clip: text; -webkit-text-fill-color: transparent;
  }
  .counter-btn {
    padding: 10px 28px; font-size: 1.1rem; font-weight: 600;
    border: none; border-radius: 10px; cursor: pointer;
    background: linear-gradient(135deg, #f59e0b, #ef4444);
    color: #fff; transition: .2s;
  }
  .counter-btn:hover { transform: scale(1.05); }

  .footer { color: #52525b; font-size: .85rem; text-align: center; }
  .badge {
    display: inline-block; padding: 4px 14px; border-radius: 999px;
    font-size: .75rem; font-weight: 600;
    background: rgba(124,58,237,.15); color: #a78bfa;
    border: 1px solid rgba(124,58,237,.25);
  }



`.trim();
