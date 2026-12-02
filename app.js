(function () {
  "use strict";

  var DEFAULT_DATA = {
    site: {
      title: "fittan99 — Modding Hub",
      badge: "fittan99 Modding Hub",
      onlineSince: "ONLINE SINCE 2026",
      tagline: "MWC & MSC Mods, Custom 3D Assets, Forks & Experiments.",
      about: "Welcome to fittan99's modding hub. Here you can find my original mods for My Winter Car / My Summer Car, updated forks of community mods, changelogs, and direct download links.",
      githubUrl: "https://github.com/",
      nexusUrl: "https://www.nexusmods.com/",
      discord: "fittan99"
    },
    posts: [
      {
        id: "post_1",
        title: "TheLaptopMod v1.0.0 Released",
        type: "RELEASE",
        date: "2026-12-01",
        body: "- Added ThinkNote 365E with Doors XP & extended battery\n- Added 2CD Jewel Box, ThinkNote Case & 12V->220V Car Inverter\n- Added Perajarvi Saa.fi Weather Portal & live game clock\n- Full MWCoop multiplayer sync"
      },
      {
        id: "post_2",
        title: "fittan99 XP Hub Online",
        type: "WEBSITE",
        date: "2026-12-02",
        body: "- Windows XP Luna + Fittan (DUJ 822) hub launched\n- Added Mods & Forks directory with search\n- Firebase Auth + Firestore live editor ready"
      }
    ],
    projects: [
      {
        id: "proj_1",
        name: "TheLaptopMod",
        cat: "MWC",
        author: "BY fittan99",
        desc: "Working 1999/2000s laptops (ThinkNote 99, 365E, Sunsung, PowerBook), Doors 98/XP, car inverter, 2CD box & MWCoop sync.",
        url: "",
        repo: ""
      },
      {
        id: "proj_2",
        name: "PerajarviBanking",
        cat: "MWC",
        author: "BY fittan99",
        desc: "Banking & financial expansion for My Winter Car.",
        url: "",
        repo: ""
      },
      {
        id: "proj_3",
        name: "DrivableLamore",
        cat: "MWC",
        author: "BY fittan99",
        desc: "Makes the Lamore vehicle drivable with full interactions.",
        url: "",
        repo: ""
      },
      {
        id: "proj_4",
        name: "EnhancedSmoking",
        cat: "MWC",
        author: "BY fittan99",
        desc: "Expanded smoking mechanics and realism tweaks.",
        url: "",
        repo: ""
      },
      {
        id: "proj_5",
        name: "GromAZ250",
        cat: "MWC",
        author: "BY fittan99",
        desc: "Custom vehicle / hardware mod for MWC.",
        url: "",
        repo: ""
      },
      {
        id: "proj_6",
        name: "SakerMWC",
        cat: "MWC",
        author: "BY fittan99",
        desc: "Custom Saker mod for My Winter Car.",
        url: "",
        repo: ""
      },
      {
        id: "fork_1",
        name: "Community Mod Fork (Example)",
        cat: "FORK",
        author: "Fork of OriginalAuthor (maintained by fittan99)",
        desc: "Updated fork with bugfixes and My Winter Car compatibility. Log in as admin to edit or add more forks.",
        url: "",
        repo: ""
      }
    ]
  };

  var cfg = window.FITTAN99_FIREBASE_CONFIG || {};
  var isFirebaseConfigured = !!(cfg.apiKey && cfg.apiKey !== "YOUR_API_KEY" && window.firebase);
  var auth = null;
  var db = null;

  var state = {
    site: Object.assign({}, DEFAULT_DATA.site),
    posts: DEFAULT_DATA.posts.slice(),
    projects: DEFAULT_DATA.projects.slice(),
    modFilter: "ALL",
    searchQuery: "",
    user: null,
    isAdmin: false,
    authMode: "login"
  };

  var LS_DATA_KEY = "fittan99_hub_data_v1";
  var LS_USERS_KEY = "fittan99_hub_demo_users_v1";
  var LS_SESSION_KEY = "fittan99_hub_demo_session_v1";

  function loadDemoData() {
    try {
      var raw = localStorage.getItem(LS_DATA_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed.site) state.site = parsed.site;
        if (Array.isArray(parsed.posts)) state.posts = parsed.posts;
        if (Array.isArray(parsed.projects)) state.projects = parsed.projects;
      }
    } catch (e) {}
  }

  function saveDemoData() {
    localStorage.setItem(LS_DATA_KEY, JSON.stringify({
      site: state.site,
      posts: state.posts,
      projects: state.projects
    }));
  }

  function updateClock() {
    var d = new Date();
    var pad = function (n) { return n < 10 ? "0" + n : "" + n; };
    document.getElementById("ui-clock").textContent = pad(d.getHours()) + ":" + pad(d.getMinutes());
  }
  setInterval(updateClock, 1000);
  updateClock();

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderAll() {
    document.getElementById("ui-site-title").textContent = state.site.title || "fittan99 — Modding Hub";
    document.getElementById("ui-home-badge").textContent = state.site.badge || "fittan99 Modding Hub";
    document.getElementById("ui-online-since").textContent = state.site.onlineSince || "ONLINE SINCE 2026";
    document.getElementById("ui-tagline").textContent = state.site.tagline || "";
    document.getElementById("ui-about").textContent = state.site.about || "";

    var gh = state.site.githubUrl || "https://github.com/";
    var nx = state.site.nexusUrl || "https://www.nexusmods.com/";
    document.getElementById("btn-github-top").href = gh;
    document.getElementById("sm-github").href = gh;
    document.getElementById("link-github").href = gh;
    document.getElementById("link-github").textContent = gh;
    document.getElementById("btn-nexus-top").href = nx;
    document.getElementById("sm-nexus").href = nx;
    document.getElementById("link-nexus").href = nx;
    document.getElementById("link-nexus").textContent = nx;
    document.getElementById("link-discord").textContent = state.site.discord || "fittan99";

    document.getElementById("ui-backend-mode").textContent = isFirebaseConfigured ? "FIREBASE" : "DEMO (LOCAL)";
    document.body.classList.toggle("is-admin", !!state.isAdmin);

    var modCount = state.projects.filter(function (p) { return p.cat !== "FORK"; }).length;
    var forkCount = state.projects.filter(function (p) { return p.cat === "FORK"; }).length;
    document.getElementById("stat-mods").textContent = modCount;
    document.getElementById("stat-forks").textContent = forkCount;
    document.getElementById("stat-posts").textContent = state.posts.length;

    var welcomeEl = document.getElementById("ui-welcome-user");
    var authBtn = document.getElementById("btn-open-auth");
    var logoutBtn = document.getElementById("btn-logout");
    var smHdr = document.getElementById("sm-user-header");
    if (state.user) {
      var roleTag = state.isAdmin ? " [ADMIN]" : " [USER]";
      var label = (state.user.username || state.user.email) + roleTag;
      welcomeEl.textContent = "* Logged in as " + label;
      smHdr.textContent = label;
      authBtn.style.display = "none";
      logoutBtn.style.display = "inline-block";
    } else {
      welcomeEl.textContent = "* Welcome, visitor";
      smHdr.textContent = "fittan99 (Guest)";
      authBtn.style.display = "inline-block";
      logoutBtn.style.display = "none";
    }

    renderPosts();
    renderProjects();
  }

  function renderPosts() {
    var container = document.getElementById("posts-container");
    if (!state.posts.length) {
      container.innerHTML = '<div class="xp-post">No posts yet.</div>';
      return;
    }
    var sorted = state.posts.slice().sort(function (a, b) {
      return (b.date || "").localeCompare(a.date || "");
    });
    container.innerHTML = sorted.map(function (p) {
      var imgHtml = p.image ? '<img class="xp-post-img" src="' + esc(p.image) + '" alt="Post image" />' : '';
      return (
        '<div class="xp-post">' +
          '<div class="xp-post-head">' +
            '<div>' +
              '<div class="xp-post-title">' + esc(p.title) + '</div>' +
              '<div class="xp-post-meta"><span class="xp-type-pill">' + esc(p.type) + '</span> &bull; ' + esc(p.date) + '</div>' +
            '</div>' +
            '<div class="btn-row">' +
              '<button class="xp-btn admin-only" onclick="window.__editPost(\'' + esc(p.id) + '\')">Edit</button>' +
              '<button class="xp-btn danger admin-only" onclick="window.__delPost(\'' + esc(p.id) + '\')">Del</button>' +
            '</div>' +
          '</div>' +
          '<div class="xp-post-body">' + esc(p.body) + '</div>' +
          imgHtml +
        '</div>'
      );
    }).join("");
  }

  function renderProjectCard(p) {
    var links = "";
    if (p.fileData) {
      links += '<a class="xp-btn olive" href="' + esc(p.fileData) + '" download="' + esc(p.fileName || (p.name + ".zip")) + '">Download (' + esc(p.fileName || "File") + ')</a>';
    } else if (p.dlUrl) {
      links += '<a class="xp-btn olive" href="' + esc(p.dlUrl) + '" download>Direct Download</a>';
    }
    if (p.url) links += '<a class="xp-btn primary" href="' + esc(p.url) + '" target="_blank" rel="noopener">Nexus / Page</a>';
    if (p.repo) links += '<a class="xp-btn" href="' + esc(p.repo) + '" target="_blank" rel="noopener">Source</a>';
    var pillCls = p.cat === "FORK" ? "fork" : (p.cat === "MSC" ? "msc" : "");
    var imgHtml = p.image ? '<img class="xp-card-img" src="' + esc(p.image) + '" alt="' + esc(p.name) + '" />' : '';
    return (
      '<div class="xp-card ' + (p.cat === "FORK" ? "fork-card" : "") + '">' +
        '<div>' +
          imgHtml +
          '<div class="xp-card-top">' +
            '<span class="xp-card-name">' + esc(p.name) + '</span>' +
            '<span class="cat-pill ' + pillCls + '">' + esc(p.cat) + '</span>' +
          '</div>' +
          '<div class="xp-card-author">' + esc(p.author) + '</div>' +
          '<div class="xp-card-desc">' + esc(p.desc) + '</div>' +
        '</div>' +
        '<div class="btn-row">' +
          links +
          '<button class="xp-btn admin-only" onclick="window.__editProj(\'' + esc(p.id) + '\')">Edit</button>' +
          '<button class="xp-btn danger admin-only" onclick="window.__delProj(\'' + esc(p.id) + '\')">Del</button>' +
        '</div>' +
      '</div>'
    );
  }

  function renderProjects() {
    var modsGrid = document.getElementById("mods-grid");
    var forksGrid = document.getElementById("forks-grid");
    var q = (state.searchQuery || "").toLowerCase();

    var matchesQuery = function (p) {
      if (!q) return true;
      return (p.name || "").toLowerCase().indexOf(q) >= 0 ||
        (p.desc || "").toLowerCase().indexOf(q) >= 0 ||
        (p.author || "").toLowerCase().indexOf(q) >= 0;
    };

    var mods = state.projects.filter(function (p) {
      if (p.cat === "FORK") return false;
      return (state.modFilter === "ALL" || p.cat === state.modFilter) && matchesQuery(p);
    });
    var forks = state.projects.filter(function (p) {
      return p.cat === "FORK" && matchesQuery(p);
    });

    modsGrid.innerHTML = mods.length ? mods.map(renderProjectCard).join("") : '<div class="xp-post">No matching mods.</div>';
    forksGrid.innerHTML = forks.length ? forks.map(renderProjectCard).join("") : '<div class="xp-post">No matching forks.</div>';
  }

  async function loadFirebaseContent() {
    try {
      var siteDoc = await db.collection("config").doc("site").get();
      if (siteDoc.exists) {
        state.site = Object.assign({}, DEFAULT_DATA.site, siteDoc.data());
      } else if (state.isAdmin) {
        await db.collection("config").doc("site").set(state.site);
      }

      var postsSnap = await db.collection("posts").get();
      if (postsSnap.empty && state.isAdmin && !localStorage.getItem("fittan99_seeded_posts")) {
        localStorage.setItem("fittan99_seeded_posts", "1");
        for (var i = 0; i < DEFAULT_DATA.posts.length; i++) {
          var dp = DEFAULT_DATA.posts[i];
          await db.collection("posts").doc(dp.id).set({
            title: dp.title, type: dp.type, date: dp.date, body: dp.body
          });
        }
        postsSnap = await db.collection("posts").get();
      }
      if (!postsSnap.empty || localStorage.getItem("fittan99_seeded_posts")) {
        state.posts = postsSnap.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); });
      }

      var projSnap = await db.collection("projects").get();
      if (projSnap.empty && state.isAdmin && !localStorage.getItem("fittan99_seeded_projects")) {
        localStorage.setItem("fittan99_seeded_projects", "1");
        for (var j = 0; j < DEFAULT_DATA.projects.length; j++) {
          var dj = DEFAULT_DATA.projects[j];
          await db.collection("projects").doc(dj.id).set({
            name: dj.name, cat: dj.cat, author: dj.author, desc: dj.desc, url: dj.url || "", repo: dj.repo || ""
          });
        }
        projSnap = await db.collection("projects").get();
      }
      if (!projSnap.empty || localStorage.getItem("fittan99_seeded_projects")) {
        state.projects = projSnap.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); });
      }
    } catch (err) {
      console.error("Firestore load error:", err);
    }
    renderAll();
  }

  async function saveSiteConfig(newSite) {
    state.site = newSite;
    if (isFirebaseConfigured) {
      await db.collection("config").doc("site").set(newSite, { merge: true });
    } else {
      saveDemoData();
    }
    renderAll();
  }

  async function savePost(post) {
    if (isFirebaseConfigured) {
      try {
        var payload = {
          title: post.title,
          type: post.type,
          date: post.date,
          body: post.body,
          image: post.image || ""
        };
        if (post.id) {
          await db.collection("posts").doc(post.id).set(payload);
        } else {
          await db.collection("posts").add(payload);
        }
        await loadFirebaseContent();
      } catch (err) {
        alert("Save post failed: " + (err.message || err));
      }
    } else {
      if (!post.id) {
        post.id = "post_" + Date.now();
        state.posts.unshift(post);
      } else {
        state.posts = state.posts.map(function (p) { return p.id === post.id ? post : p; });
      }
      saveDemoData();
      renderAll();
    }
  }

  async function deletePost(id) {
    if (!confirm("Delete this post?")) return;
    if (isFirebaseConfigured) {
      try {
        localStorage.setItem("fittan99_seeded_posts", "1");
        await db.collection("posts").doc(id).delete();
        state.posts = state.posts.filter(function (p) { return p.id !== id; });
        renderAll();
      } catch (err) {
        alert("Delete failed: " + (err.message || err));
      }
    } else {
      state.posts = state.posts.filter(function (p) { return p.id !== id; });
      saveDemoData();
      renderAll();
    }
  }

  async function saveProject(proj) {
    if (isFirebaseConfigured) {
      try {
        var payload = {
          name: proj.name,
          cat: proj.cat,
          author: proj.author,
          desc: proj.desc,
          url: proj.url || "",
          repo: proj.repo || "",
          image: proj.image || "",
          dlUrl: proj.dlUrl || "",
          fileData: proj.fileData || "",
          fileName: proj.fileName || ""
        };
        if (proj.id) {
          await db.collection("projects").doc(proj.id).set(payload);
        } else {
          await db.collection("projects").add(payload);
        }
        await loadFirebaseContent();
      } catch (err) {
        alert("Save mod failed: " + (err.message || err));
      }
    } else {
      if (!proj.id) {
        proj.id = "proj_" + Date.now();
        state.projects.push(proj);
      } else {
        state.projects = state.projects.map(function (p) { return p.id === proj.id ? proj : p; });
      }
      saveDemoData();
      renderAll();
    }
  }

  async function deleteProject(id) {
    if (!confirm("Delete this mod / fork?")) return;
    if (isFirebaseConfigured) {
      try {
        localStorage.setItem("fittan99_seeded_projects", "1");
        await db.collection("projects").doc(id).delete();
        state.projects = state.projects.filter(function (p) { return p.id !== id; });
        renderAll();
      } catch (err) {
        alert("Delete failed: " + (err.message || err));
      }
    } else {
      state.projects = state.projects.filter(function (p) { return p.id !== id; });
      saveDemoData();
      renderAll();
    }
  }

  // --- Start Menu ---
  var startBtn = document.getElementById("btn-start");
  var startMenu = document.getElementById("xp-start-menu");
  startBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    startMenu.classList.toggle("open");
  });
  document.addEventListener("click", function (e) {
    if (!startMenu.contains(e.target) && e.target !== startBtn) {
      startMenu.classList.remove("open");
    }
  });

  // --- Modals ---
  function openModal(id) {
    startMenu.classList.remove("open");
    document.getElementById(id).classList.add("open");
  }
  function closeModal(id) {
    document.getElementById(id).classList.remove("open");
  }
  document.querySelectorAll("[data-close]").forEach(function (el) {
    el.addEventListener("click", function () { closeModal(el.getAttribute("data-close")); });
  });

  // --- Auth ---
  function setAuthMode(mode) {
    state.authMode = mode;
    document.getElementById("tab-login").classList.toggle("active-tab", mode === "login");
    document.getElementById("tab-register").classList.toggle("active-tab", mode === "register");
    document.getElementById("group-username").style.display = mode === "register" ? "block" : "none";
    document.getElementById("btn-auth-submit").textContent = mode === "register" ? "Register" : "Login";
    document.getElementById("auth-msg").textContent = "";
  }
  document.getElementById("tab-login").addEventListener("click", function () { setAuthMode("login"); });
  document.getElementById("tab-register").addEventListener("click", function () { setAuthMode("register"); });

  function openAuth() { setAuthMode("login"); openModal("modal-auth"); }
  document.getElementById("btn-open-auth").addEventListener("click", openAuth);
  document.getElementById("desk-auth-btn").addEventListener("click", openAuth);
  document.getElementById("sm-auth-btn").addEventListener("click", openAuth);

  document.getElementById("btn-logout").addEventListener("click", async function () {
    if (isFirebaseConfigured && auth) {
      await auth.signOut();
    } else {
      localStorage.removeItem(LS_SESSION_KEY);
      state.user = null;
      state.isAdmin = false;
      renderAll();
    }
  });

  document.getElementById("form-auth").addEventListener("submit", async function (e) {
    e.preventDefault();
    var msgEl = document.getElementById("auth-msg");
    msgEl.textContent = "Connecting...";

    var email = document.getElementById("auth-email").value.trim().toLowerCase();
    var password = document.getElementById("auth-password").value;
    var username = document.getElementById("auth-username").value.trim() || email.split("@")[0];

    try {
      if (isFirebaseConfigured) {
        if (state.authMode === "register") {
          var cred = await auth.createUserWithEmailAndPassword(email, password);
          var adminDoc = await db.collection("config").doc("admin").get();
          var role = adminDoc.exists ? "user" : "admin";
          if (!adminDoc.exists) {
            await db.collection("config").doc("admin").set({ ownerUid: cred.user.uid });
          }
          await db.collection("users").doc(cred.user.uid).set({
            username: username,
            email: email,
            role: role
          });
        } else {
          await auth.signInWithEmailAndPassword(email, password);
        }
        closeModal("modal-auth");
      } else {
        var users = JSON.parse(localStorage.getItem(LS_USERS_KEY) || "[]");
        if (state.authMode === "register") {
          if (users.some(function (u) { return u.email === email; })) {
            throw new Error("Account already exists.");
          }
          var isFirst = users.length === 0;
          var newUser = { email: email, password: password, username: username, role: isFirst ? "admin" : "user" };
          users.push(newUser);
          localStorage.setItem(LS_USERS_KEY, JSON.stringify(users));
          localStorage.setItem(LS_SESSION_KEY, JSON.stringify({ email: email, username: username, role: newUser.role }));
          state.user = newUser;
          state.isAdmin = newUser.role === "admin";
        } else {
          var found = users.find(function (u) { return u.email === email && u.password === password; });
          if (!found) throw new Error("Invalid email or password.");
          localStorage.setItem(LS_SESSION_KEY, JSON.stringify({ email: found.email, username: found.username, role: found.role }));
          state.user = found;
          state.isAdmin = found.role === "admin";
        }
        renderAll();
        closeModal("modal-auth");
      }
    } catch (err) {
      msgEl.textContent = err.message || "Auth error";
    }
  });

  // --- File & Image Helpers ---
  function compressImageFile(file, maxW, quality) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onerror = function () { reject(new Error("Failed to read image")); };
      reader.onload = function (ev) {
        var img = new Image();
        img.onerror = function () { reject(new Error("Invalid image file")); };
        img.onload = function () {
          var w = img.width;
          var h = img.height;
          if (w > maxW) {
            h = Math.round((h * maxW) / w);
            w = maxW;
          }
          var canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          var ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL("image/jpeg", quality));
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function readBinaryFileLimited(file, maxBytes) {
    return new Promise(function (resolve, reject) {
      if (file.size > maxBytes) {
        reject(new Error("File too large (" + Math.round(file.size / 1024) + " KB). Max 700 KB for direct DB storage — for bigger files, put the .zip in GitHub 'downloads/' folder and paste 'downloads/" + file.name + "' into Direct Download URL."));
        return;
      }
      var reader = new FileReader();
      reader.onerror = function () { reject(new Error("Failed to read file")); };
      reader.onload = function (ev) { resolve(ev.target.result); };
      reader.readAsDataURL(file);
    });
  }

  var _draftPostImg = "";
  var _draftProjImg = "";
  var _draftProjFileData = "";
  var _draftProjFileName = "";

  function setImgPreview(previewId, clearBtnId, src) {
    var img = document.getElementById(previewId);
    var btn = document.getElementById(clearBtnId);
    if (src) {
      img.src = src;
      img.style.display = "block";
      btn.style.display = "inline-block";
    } else {
      img.removeAttribute("src");
      img.style.display = "none";
      btn.style.display = "none";
    }
  }

  document.getElementById("post-img-url").addEventListener("input", function (e) {
    _draftPostImg = e.target.value.trim();
    setImgPreview("post-img-preview", "btn-clear-post-img", _draftPostImg);
  });
  document.getElementById("post-img-file").addEventListener("change", async function (e) {
    var f = e.target.files && e.target.files[0];
    if (!f) return;
    try {
      _draftPostImg = await compressImageFile(f, 900, 0.80);
      document.getElementById("post-img-url").value = "";
      setImgPreview("post-img-preview", "btn-clear-post-img", _draftPostImg);
    } catch (err) { alert(err.message); }
  });
  document.getElementById("btn-clear-post-img").addEventListener("click", function () {
    _draftPostImg = "";
    document.getElementById("post-img-url").value = "";
    document.getElementById("post-img-file").value = "";
    setImgPreview("post-img-preview", "btn-clear-post-img", "");
  });

  document.getElementById("proj-img-url").addEventListener("input", function (e) {
    _draftProjImg = e.target.value.trim();
    setImgPreview("proj-img-preview", "btn-clear-proj-img", _draftProjImg);
  });
  document.getElementById("proj-img-file").addEventListener("change", async function (e) {
    var f = e.target.files && e.target.files[0];
    if (!f) return;
    try {
      _draftProjImg = await compressImageFile(f, 720, 0.80);
      document.getElementById("proj-img-url").value = "";
      setImgPreview("proj-img-preview", "btn-clear-proj-img", _draftProjImg);
    } catch (err) { alert(err.message); }
  });
  document.getElementById("btn-clear-proj-img").addEventListener("click", function () {
    _draftProjImg = "";
    document.getElementById("proj-img-url").value = "";
    document.getElementById("proj-img-file").value = "";
    setImgPreview("proj-img-preview", "btn-clear-proj-img", "");
  });

  document.getElementById("proj-dl-file").addEventListener("change", async function (e) {
    var f = e.target.files && e.target.files[0];
    if (!f) return;
    try {
      _draftProjFileData = await readBinaryFileLimited(f, 700 * 1024);
      _draftProjFileName = f.name;
      document.getElementById("proj-dl-status").textContent = "Attached: " + f.name + " (" + Math.round(f.size / 1024) + " KB)";
      document.getElementById("btn-clear-proj-dl").style.display = "inline-block";
    } catch (err) {
      e.target.value = "";
      alert(err.message);
    }
  });
  document.getElementById("btn-clear-proj-dl").addEventListener("click", function () {
    _draftProjFileData = "";
    _draftProjFileName = "";
    document.getElementById("proj-dl-file").value = "";
    document.getElementById("proj-dl-status").textContent = "";
    document.getElementById("btn-clear-proj-dl").style.display = "none";
  });

  // --- Post Modal ---
  function openNewPost() {
    document.getElementById("post-modal-title").textContent = "New Post";
    document.getElementById("post-id").value = "";
    document.getElementById("post-title-in").value = "";
    document.getElementById("post-type-in").value = "UPDATES";
    document.getElementById("post-date-in").value = new Date().toISOString().slice(0, 10);
    document.getElementById("post-body-in").value = "";
    _draftPostImg = "";
    document.getElementById("post-img-url").value = "";
    document.getElementById("post-img-file").value = "";
    setImgPreview("post-img-preview", "btn-clear-post-img", "");
    openModal("modal-post");
  }
  document.getElementById("btn-new-post").addEventListener("click", openNewPost);
  document.getElementById("btn-new-post-inline").addEventListener("click", openNewPost);
  document.getElementById("sm-new-post").addEventListener("click", openNewPost);

  window.__editPost = function (id) {
    var p = state.posts.find(function (x) { return x.id === id; });
    if (!p) return;
    document.getElementById("post-modal-title").textContent = "Edit Post";
    document.getElementById("post-id").value = p.id;
    document.getElementById("post-title-in").value = p.title;
    document.getElementById("post-type-in").value = p.type;
    document.getElementById("post-date-in").value = p.date;
    document.getElementById("post-body-in").value = p.body;
    _draftPostImg = p.image || "";
    document.getElementById("post-img-url").value = _draftPostImg.indexOf("data:") === 0 ? "" : _draftPostImg;
    document.getElementById("post-img-file").value = "";
    setImgPreview("post-img-preview", "btn-clear-post-img", _draftPostImg);
    openModal("modal-post");
  };
  window.__delPost = deletePost;

  document.getElementById("form-post").addEventListener("submit", async function (e) {
    e.preventDefault();
    await savePost({
      id: document.getElementById("post-id").value,
      title: document.getElementById("post-title-in").value.trim(),
      type: document.getElementById("post-type-in").value,
      date: document.getElementById("post-date-in").value.trim(),
      body: document.getElementById("post-body-in").value,
      image: _draftPostImg
    });
    closeModal("modal-post");
  });

  // --- Project / Fork Modal ---
  function openNewProject(defaultCat) {
    document.getElementById("proj-modal-title").textContent = defaultCat === "FORK" ? "Add Mod Fork" : "Add Mod";
    document.getElementById("proj-id").value = "";
    document.getElementById("proj-name-in").value = "";
    document.getElementById("proj-cat-in").value = defaultCat || "MWC";
    document.getElementById("proj-author-in").value = defaultCat === "FORK" ? "Fork of " : "BY fittan99";
    document.getElementById("proj-desc-in").value = "";
    document.getElementById("proj-url-in").value = "";
    document.getElementById("proj-repo-in").value = "";
    _draftProjImg = "";
    document.getElementById("proj-img-url").value = "";
    document.getElementById("proj-img-file").value = "";
    setImgPreview("proj-img-preview", "btn-clear-proj-img", "");
    _draftProjFileData = "";
    _draftProjFileName = "";
    document.getElementById("proj-dl-url").value = "";
    document.getElementById("proj-dl-file").value = "";
    document.getElementById("proj-dl-status").textContent = "";
    document.getElementById("btn-clear-proj-dl").style.display = "none";
    openModal("modal-project");
  }
  document.getElementById("btn-new-project").addEventListener("click", function () { openNewProject("MWC"); });
  document.getElementById("btn-new-mod-inline").addEventListener("click", function () { openNewProject("MWC"); });
  document.getElementById("btn-new-fork-inline").addEventListener("click", function () { openNewProject("FORK"); });
  document.getElementById("sm-new-proj").addEventListener("click", function () { openNewProject("MWC"); });

  window.__editProj = function (id) {
    var p = state.projects.find(function (x) { return x.id === id; });
    if (!p) return;
    document.getElementById("proj-modal-title").textContent = "Edit Mod / Fork";
    document.getElementById("proj-id").value = p.id;
    document.getElementById("proj-name-in").value = p.name;
    document.getElementById("proj-cat-in").value = p.cat;
    document.getElementById("proj-author-in").value = p.author;
    document.getElementById("proj-desc-in").value = p.desc;
    document.getElementById("proj-url-in").value = p.url || "";
    document.getElementById("proj-repo-in").value = p.repo || "";
    _draftProjImg = p.image || "";
    document.getElementById("proj-img-url").value = _draftProjImg.indexOf("data:") === 0 ? "" : _draftProjImg;
    document.getElementById("proj-img-file").value = "";
    setImgPreview("proj-img-preview", "btn-clear-proj-img", _draftProjImg);
    _draftProjFileData = p.fileData || "";
    _draftProjFileName = p.fileName || "";
    document.getElementById("proj-dl-url").value = p.dlUrl || "";
    document.getElementById("proj-dl-file").value = "";
    if (_draftProjFileData) {
      document.getElementById("proj-dl-status").textContent = "Attached: " + (_draftProjFileName || "file");
      document.getElementById("btn-clear-proj-dl").style.display = "inline-block";
    } else {
      document.getElementById("proj-dl-status").textContent = "";
      document.getElementById("btn-clear-proj-dl").style.display = "none";
    }
    openModal("modal-project");
  };
  window.__delProj = deleteProject;

  document.getElementById("form-project").addEventListener("submit", async function (e) {
    e.preventDefault();
    await saveProject({
      id: document.getElementById("proj-id").value,
      name: document.getElementById("proj-name-in").value.trim(),
      cat: document.getElementById("proj-cat-in").value,
      author: document.getElementById("proj-author-in").value.trim(),
      desc: document.getElementById("proj-desc-in").value.trim(),
      url: document.getElementById("proj-url-in").value.trim(),
      repo: document.getElementById("proj-repo-in").value.trim(),
      image: _draftProjImg,
      dlUrl: document.getElementById("proj-dl-url").value.trim(),
      fileData: _draftProjFileData,
      fileName: _draftProjFileName
    });
    closeModal("modal-project");
  });

  // --- Site Settings ---
  function openSiteEditor() {
    document.getElementById("site-title-in").value = state.site.title || "";
    document.getElementById("site-badge-in").value = state.site.badge || "";
    document.getElementById("site-since-in").value = state.site.onlineSince || "";
    document.getElementById("site-tagline-in").value = state.site.tagline || "";
    document.getElementById("site-about-in").value = state.site.about || "";
    document.getElementById("site-github-in").value = state.site.githubUrl || "";
    document.getElementById("site-nexus-in").value = state.site.nexusUrl || "";
    document.getElementById("site-discord-in").value = state.site.discord || "";
    openModal("modal-site");
  }
  document.getElementById("btn-edit-site").addEventListener("click", openSiteEditor);
  document.getElementById("btn-edit-home").addEventListener("click", openSiteEditor);
  document.getElementById("btn-edit-links").addEventListener("click", openSiteEditor);
  document.getElementById("sm-edit-site").addEventListener("click", openSiteEditor);

  document.getElementById("form-site").addEventListener("submit", async function (e) {
    e.preventDefault();
    await saveSiteConfig({
      title: document.getElementById("site-title-in").value.trim(),
      badge: document.getElementById("site-badge-in").value.trim(),
      onlineSince: document.getElementById("site-since-in").value.trim(),
      tagline: document.getElementById("site-tagline-in").value.trim(),
      about: document.getElementById("site-about-in").value,
      githubUrl: document.getElementById("site-github-in").value.trim(),
      nexusUrl: document.getElementById("site-nexus-in").value.trim(),
      discord: document.getElementById("site-discord-in").value.trim()
    });
    closeModal("modal-site");
  });

  // --- Filter & Search ---
  document.querySelectorAll("#mod-filters .xp-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll("#mod-filters .xp-btn").forEach(function (b) { b.classList.remove("active-tab"); });
      btn.classList.add("active-tab");
      state.modFilter = btn.getAttribute("data-filter");
      renderProjects();
    });
  });

  document.getElementById("mod-search").addEventListener("input", function (e) {
    state.searchQuery = e.target.value;
    renderProjects();
  });

  // --- Boot ---
  if (isFirebaseConfigured) {
    firebase.initializeApp(cfg);
    auth = firebase.auth();
    db = firebase.firestore();

    auth.onAuthStateChanged(async function (fbUser) {
      if (fbUser) {
        var udoc = await db.collection("users").doc(fbUser.uid).get();
        var udata = udoc.exists ? udoc.data() : { username: fbUser.email, role: "user" };
        var adminDoc = await db.collection("config").doc("admin").get();
        var isOwner = adminDoc.exists && adminDoc.data().ownerUid === fbUser.uid;
        state.user = { uid: fbUser.uid, email: fbUser.email, username: udata.username };
        state.isAdmin = isOwner || udata.role === "admin";
      } else {
        state.user = null;
        state.isAdmin = false;
      }
      await loadFirebaseContent();
    });
  } else {
    loadDemoData();
    try {
      var sess = JSON.parse(localStorage.getItem(LS_SESSION_KEY) || "null");
      if (sess) {
        state.user = sess;
        state.isAdmin = sess.role === "admin";
      }
    } catch (e) {}
    renderAll();
  }
})();
