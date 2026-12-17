// TokenTrim embed: <script src="https://YOUR-SITE/embed.js" async></script>
// Adds a small LLM cost calculator in an iframe where the tag sits.
(function () {
  var s = document.currentScript;
  if (!s || !s.src) return;
  var origin = new URL(s.src).origin;
  var f = document.createElement("iframe");
  f.src = origin + "/embed";
  f.title = "TokenTrim LLM cost calculator";
  f.loading = "lazy";
  f.style.cssText = "width:100%;max-width:640px;height:330px;border:0;display:block";
  f.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
  s.parentNode.insertBefore(f, s.nextSibling);
})();
