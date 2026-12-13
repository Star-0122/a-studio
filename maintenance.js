(() => {
  const PASSWORD = "Ast-365";
  const START_AT = new Date("2026-12-14T08:00:00+09:00").getTime();
  const END_AT = new Date("2026-12-16T20:00:00+09:00").getTime();
  const AUTH_KEY = "aStudioMaintenanceAuthorizedV1";
  const TEST_KEY = "aStudioMaintenanceTestV1";
  const params = new URLSearchParams(location.search);
  if (params.get("maintenance-test") === "1") {
    try { sessionStorage.setItem(TEST_KEY, "1"); } catch (_) {}
  }
  let testMode = false;
  let authorized = false;
  try {
    testMode = sessionStorage.getItem(TEST_KEY) === "1";
    authorized = sessionStorage.getItem(AUTH_KEY) === "1";
  } catch (_) {}
  const now = Date.now();
  const maintenanceActive = testMode || (now >= START_AT && now < END_AT);
  if (!maintenanceActive || authorized) return;

  document.documentElement.style.overflow = "hidden";
  const style = document.createElement("style");
  style.textContent = `
    #a-studio-maintenance-gate{position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;padding:24px;background:#f7f3ec;color:#51483f;font-family:"Noto Sans JP","Yu Gothic",Meiryo,sans-serif}
    #a-studio-maintenance-gate *{box-sizing:border-box}
    #a-studio-maintenance-gate .panel{width:min(440px,100%);padding:34px 28px;background:#fffdf9;border:1px solid #e5ddd1;border-radius:22px;text-align:center;box-shadow:0 18px 55px #51483f12}
    #a-studio-maintenance-gate .eyebrow{font-size:10px;letter-spacing:.2em;color:#718fa3;font-weight:700}
    #a-studio-maintenance-gate h1{font:500 27px "Yu Mincho",serif;letter-spacing:.06em;margin:13px 0}
    #a-studio-maintenance-gate p{font-size:13px;line-height:1.9;color:#887e72;margin:0 0 20px}
    #a-studio-maintenance-gate input{width:100%;padding:13px 15px;border:1px solid #d9d0c3;border-radius:10px;background:white;color:#51483f;font:inherit;font-size:16px;outline-offset:3px}
    #a-studio-maintenance-gate button{width:100%;margin-top:12px;padding:13px;border:0;border-radius:99px;background:#51483f;color:white;font:inherit;cursor:pointer}
    #a-studio-maintenance-gate .error{min-height:1.5em;margin:10px 0 0;color:#a34f45;font-size:12px}
    #a-studio-maintenance-gate .admin{margin-top:18px;font-size:10px;color:#a49a8e}
  `;
  document.head.appendChild(style);
  const gate = document.createElement("div");
  gate.id = "a-studio-maintenance-gate";
  gate.innerHTML = `
    <div class="panel">
      <div class="eyebrow">A STUDIO — MAINTENANCE</div>
      <h1>メンテナンス中</h1>
      <p>ただいま、Aスタジオのメンテナンスを実施しています。<br>管理者はパスワードを入力してください。</p>
      <form id="a-studio-maintenance-form">
        <input id="a-studio-maintenance-password" type="password" autocomplete="current-password" placeholder="管理者パスワード" aria-label="管理者パスワード" required>
        <button type="submit">管理者として閲覧</button>
        <div class="error" id="a-studio-maintenance-error" role="alert"></div>
      </form>
      <div class="admin">Aスタジオ</div>
    </div>`;
  document.body.appendChild(gate);
  document.getElementById("a-studio-maintenance-form").addEventListener("submit", event => {
    event.preventDefault();
    const value = document.getElementById("a-studio-maintenance-password").value;
    if (value === PASSWORD) {
      try { sessionStorage.setItem(AUTH_KEY, "1"); } catch (_) {}
      gate.remove();
      document.documentElement.style.overflow = "";
    } else {
      document.getElementById("a-studio-maintenance-error").textContent = "パスワードが正しくありません。";
      document.getElementById("a-studio-maintenance-password").select();
    }
  });
})();
