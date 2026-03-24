(function () {
  var key = document.currentScript.getAttribute("data-key")
  if (!key) return

  var API_BASE = document.currentScript.src.replace("/t.js", "")
  var FP_KEY = "lf_fp"
  var fingerprint = localStorage.getItem(FP_KEY)
  if (!fingerprint) {
    fingerprint = crypto.randomUUID
      ? crypto.randomUUID()
      : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
          var r = (Math.random() * 16) | 0
          return (c === "x" ? r : (r & 0x3) | 0x8).toString(16)
        })
    localStorage.setItem(FP_KEY, fingerprint)
  }

  var queue = []
  var context = {
    referrer: document.referrer || null,
    device: /Mobi|Android/i.test(navigator.userAgent) ? "mobile" : "desktop",
    browser: (function () {
      var ua = navigator.userAgent
      if (ua.indexOf("Chrome") > -1) return "chrome"
      if (ua.indexOf("Firefox") > -1) return "firefox"
      if (ua.indexOf("Safari") > -1) return "safari"
      return "other"
    })(),
    utm_source: getParam("utm_source"),
    utm_medium: getParam("utm_medium"),
    utm_campaign: getParam("utm_campaign"),
  }

  function getParam(name) {
    var match = location.search.match(new RegExp("[?&]" + name + "=([^&]*)"))
    return match ? decodeURIComponent(match[1]) : null
  }

  // Track page view
  var pageStart = Date.now()
  pushEvent("pageview", { url: location.pathname })

  // Track scroll depth
  var maxScroll = 0
  var scrollThresholds = [25, 50, 75, 100]
  var firedThresholds = {}
  window.addEventListener("scroll", function () {
    var scrollPercent = Math.round(
      ((window.scrollY + window.innerHeight) / document.documentElement.scrollHeight) * 100
    )
    if (scrollPercent > maxScroll) maxScroll = scrollPercent
    scrollThresholds.forEach(function (t) {
      if (scrollPercent >= t && !firedThresholds[t]) {
        firedThresholds[t] = true
        pushEvent("scroll", {
          url: location.pathname,
          metadata: { depth: t },
        })
      }
    })
  })

  // Track time on page (on unload)
  window.addEventListener("beforeunload", function () {
    var timeOnPage = Math.round((Date.now() - pageStart) / 1000)
    pushEvent("pageview_end", {
      url: location.pathname,
      metadata: { time_on_page: timeOnPage, max_scroll: maxScroll },
    })
    flush(true)
  })

  // Track form submissions
  document.addEventListener("submit", function (e) {
    var form = e.target
    var emailInput = form.querySelector('input[type="email"], input[name="email"]')
    if (!emailInput || !emailInput.value) return

    var nameInput = form.querySelector('input[name="name"], input[name="full_name"], input[name="firstName"]')
    var formData = {}
    var inputs = form.querySelectorAll("input, select, textarea")
    inputs.forEach(function (input) {
      if (input.name && input.type !== "password" && input.type !== "hidden") {
        formData[input.name] = input.value
      }
    })

    // Send lead capture
    send(API_BASE + "/api/track/lead", {
      key: key,
      fingerprint: fingerprint,
      email: emailInput.value,
      name: nameInput ? nameInput.value : null,
      form_data: formData,
      context: context,
    })
  })

  // Track clicks on links and buttons
  document.addEventListener("click", function (e) {
    var el = e.target.closest("a, button")
    if (!el) return
    pushEvent("click", {
      url: location.pathname,
      metadata: {
        tag: el.tagName.toLowerCase(),
        text: (el.textContent || "").trim().substring(0, 100),
        href: el.href || null,
      },
    })
  })

  function pushEvent(type, data) {
    queue.push({
      type: type,
      url: data.url || location.pathname,
      metadata: data.metadata || null,
      timestamp: new Date().toISOString(),
    })
  }

  // Flush events every 5 seconds
  setInterval(function () {
    flush(false)
  }, 5000)

  function flush(useBeacon) {
    if (queue.length === 0) return
    var events = queue.splice(0, queue.length)
    var payload = {
      key: key,
      fingerprint: fingerprint,
      events: events,
      context: context,
    }

    if (useBeacon && navigator.sendBeacon) {
      navigator.sendBeacon(
        API_BASE + "/api/track/events",
        new Blob([JSON.stringify(payload)], { type: "application/json" })
      )
    } else {
      send(API_BASE + "/api/track/events", payload)
    }
  }

  function send(url, data) {
    try {
      fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        keepalive: true,
      }).catch(function () {})
    } catch (e) {}
  }
})()
