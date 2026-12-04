var rts = JSON.parse(localStorage.getItem("rts") || "[]");
var hst = JSON.parse(localStorage.getItem("hst") || "[]");
var lastTxt = "";

function msg(t) {
  var b = document.getElementById("notif");
  b.innerText = t;
  b.style.display = "block";
  setTimeout(function() { b.style.display = "none"; }, 3000);
}

function tab(id) {
  document.getElementById("p-tk").className = "pg" + (id == "tk" ? " act" : "");
  document.getElementById("p-rp").className = "pg" + (id == "rp" ? " act" : "");
  document.getElementById("p-rt").className = "pg" + (id == "rt" ? " act" : "");
  document.getElementById("t-tk").className = "nb" + (id == "tk" ? " act" : "");
  document.getElementById("t-rp").className = "nb" + (id == "rp" ? " act" : "");
  document.getElementById("t-rt").className = "nb" + (id == "rt" ? " act" : "");
  maj();
}

document.getElementById("t-tk").onclick = function() { tab("tk"); };
document.getElementById("t-rp").onclick = function() { tab("rp"); };
document.getElementById("t-rt").onclick = function() { tab("rt"); };

function maj() {
  document.getElementById("n-rt").innerText = rts.length;
  document.getElementById("n-tk").innerText = hst.length;
  var tot = 0;
  for (var i = 0; i < hst.length; i++) { tot += hst[i].p; }
  document.getElementById("n-ca").innerText = tot + " F";

  var lr = document.getElementById("lst-rt");
  var sr = document.getElementById("sel-rt");
  if (!rts.length) {
    lr.innerHTML = "<p>Aucun routeur.</p>";
    sr.innerHTML = "<option value=''>-- Ajoutez un routeur --</option>";
  } else {
    lr.innerHTML = "";
    sr.innerHTML = "";
    for (var i = 0; i < rts.length; i++) {
      lr.innerHTML += "<div class='row'><div><b>" + rts[i].n + "</b><br><small>" + rts[i].ip + "</small></div><button onclick='delRt(" + i + ")' style='width:auto;padding:6px 10px;background:#3a506b'>X</button></div>";
      sr.innerHTML += "<option value='" + i + "'>" + rts[i].n + "</option>";
    }
  }

  var lh = document.getElementById("lst-rp");
  if (!hst.length) {
    lh.innerHTML = "<p>Aucune vente.</p>";
  } else {
    lh.innerHTML = "";
    for (var i = 0; i < hst.length; i++) {
      lh.innerHTML += "<div class='row'><div><b>" + hst[i].c + "</b> - " + hst[i].f + " (" + hst[i].p + " F)<br><small>" + hst[i].r + " | " + hst[i].d + "</small></div><small>" + hst[i].s + "</small></div>";
    }
  }
}

window.delRt = function(i) {
  rts.splice(i, 1);
  localStorage.setItem("rts", JSON.stringify(rts));
  maj();
  msg("Routeur supprime");
};

document.getElementById("btn-add").onclick = function() {
  var n = document.getElementById("nm-rt").value.trim();
  var ip = document.getElementById("ip-rt").value.trim();
  var u = document.getElementById("us-rt").value.trim();
  var p = document.getElementById("ps-rt").value;
  if (!n || !ip) { msg("Entrez le nom et l IP"); return; }
  rts.push({ n: n, ip: ip, u: u, p: p });
  localStorage.setItem("rts", JSON.stringify(rts));
  document.getElementById("nm-rt").value = "";
  document.getElementById("ps-rt").value = "";
  maj();
  msg("Routeur ajoute !");
};

document.getElementById("btn-tst").onclick = async function() {
  var d = document.getElementById("tst-res");
  if (!rts.length) { d.innerText = "Ajoutez un routeur."; return; }
  d.innerText = "Test VPN...";
  var txt = "";
  for (var i = 0; i " : "Erreur passe : " + rts[i].n + "<br>";
    } catch (e) {
      txt += "Hors ligne : " + rts[i].n + "<br>";
    }
  }
  d.innerHTML = txt;
};

document.getElementById("btn-gen").onclick = async function() {
  var idx = document.getElementById("sel-rt").value;
  if (idx === "") { msg("Ajoutez un routeur"); tab("rt"); return; }
  var r = rts[idx];
  var fp = document.getElementById("forf").value.split("|");
  var ch = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  var c = "";
  for (var i = 0; i < 6; i++) { c += ch.charAt(Math.floor(Math.random() * ch.length)); }
  var st = "Local";
  try {
    var rep = await fetch("https://" + r.ip + "/rest/ip/hotspot/user/add", {
      method: "POST",
      headers: { "Authorization": "Basic " + btoa(r.u + ":" + r.p), "Content-Type": "application/json" },
      body: JSON.stringify({ name: c, password: c, profile: fp[0] })
    });
    if (rep.ok) { st = "MikroTik OK"; }
  } catch (e) {}
  var dt = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  hst.unshift({ c: c, r: r.n, f: fp[0], p: parseInt(fp[1]), d: dt, s: st });
  localStorage.setItem("hst", JSON.stringify(hst));
  lastTxt = "SALIFticket : " + c + " (" + fp[0] + " - " + fp[1] + " FCFA)";
  document.getElementById("c-aff").innerText = c;
  document.getElementById("inf-rt").innerText = r.n + " | " + fp[0] + " | " + st;
  document.getElementById("res").style.display = "block";
  maj();
  msg("Ticket genere !");
};

document.getElementById("btn-cp").onclick = function() { navigator.clipboard.writeText(lastTxt); msg("Ticket copie !"); };
document.getElementById("btn-exp").onclick = function() {
  var t = "RAPPORT SALIFticket\n";
  for (var i = 0; i < hst.length; i++) { t += hst[i].d + " | " + hst[i].c + " | " + hst[i].p + "F\n"; }
  navigator.clipboard.writeText(t);
  msg("Rapport copie !");
};
document.getElementById("btn-vid").onclick = function() { hst = []; localStorage.setItem("hst", "[]"); maj(); msg("Rapport vide"); };
maj();
