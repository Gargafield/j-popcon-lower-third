'use strict';

import gsap from "gsap";

// lower-third.1.js

/*  Full graphic guide at
    https://app.gitbook.com/@chrisryanouellette/s/casparcg-html-template-guide
    Breaks down each section of code and lists all the necessary resouces
    to understand them.
    CasparCG Forum:  https://casparcgforum.org/
    CasparCG Wiki: https://github.com/CasparCG/help/wiki
*/

function horizontalLoop(items, config) {
  items = gsap.utils.toArray(items);
  config = config || {};
  let tl = gsap.timeline({
      repeat: config.repeat,
      paused: config.paused,
      defaults: { ease: "none" },
      onReverseComplete: () => tl.totalTime(tl.rawTime() + tl.duration() * 100),
    }),
    length = items.length,
    startX = items[0].offsetLeft,
    times = [],
    widths = [],
    xPercents = [],
    curIndex = 0,
    pixelsPerSecond = (config.speed || 1) * 100,
    snap = config.snap === false ? (v) => v : gsap.utils.snap(config.snap || 1), // some browsers shift by a pixel to accommodate flex layouts, so for example if width is 20% the first element's width might be 242px, and the next 243px, alternating back and forth. So we snap to 5 percentage points to make things look more natural
    totalWidth,
    curX,
    distanceToStart,
    distanceToLoop,
    item,
    i;
  gsap.set(items, {
    // convert "x" to "xPercent" to make things responsive, and populate the widths/xPercents Arrays to make lookups faster.
    xPercent: (i, el) => {
      let w = (widths[i] = parseFloat(gsap.getProperty(el, "width", "px")));
      xPercents[i] = snap(
        (parseFloat(gsap.getProperty(el, "x", "px")) / w) * 100 +
          gsap.getProperty(el, "xPercent"),
      );
      return xPercents[i];
    },
  });
  gsap.set(items, { x: 0 });
  totalWidth =
    items[length - 1].offsetLeft +
    (xPercents[length - 1] / 100) * widths[length - 1] -
    startX +
    items[length - 1].offsetWidth *
      gsap.getProperty(items[length - 1], "scaleX") +
    (parseFloat(config.paddingRight) || 0);
  for (i = 0; i < length; i++) {
    item = items[i];
    curX = (xPercents[i] / 100) * widths[i];
    distanceToStart = item.offsetLeft + curX - startX;
    distanceToLoop =
      distanceToStart + widths[i] * gsap.getProperty(item, "scaleX");
    tl.to(
      item,
      {
        xPercent: snap(((curX - distanceToLoop) / widths[i]) * 100),
        duration: distanceToLoop / pixelsPerSecond,
      },
      0,
    )
      .fromTo(
        item,
        {
          xPercent: snap(
            ((curX - distanceToLoop + totalWidth) / widths[i]) * 100,
          ),
        },
        {
          xPercent: xPercents[i],
          duration:
            (curX - distanceToLoop + totalWidth - curX) / pixelsPerSecond,
          immediateRender: false,
        },
        distanceToLoop / pixelsPerSecond,
      )
      .add("label" + i, distanceToStart / pixelsPerSecond);
    times[i] = distanceToStart / pixelsPerSecond;
  }
  function toIndex(index, vars) {
    vars = vars || {};
    Math.abs(index - curIndex) > length / 2 &&
      (index += index > curIndex ? -length : length); // always go in the shortest direction
    let newIndex = gsap.utils.wrap(0, length, index),
      time = times[newIndex];
    if (time > tl.time() !== index > curIndex) {
      // if we're wrapping the timeline's playhead, make the proper adjustments
      vars.modifiers = { time: gsap.utils.wrap(0, tl.duration()) };
      time += tl.duration() * (index > curIndex ? 1 : -1);
    }
    curIndex = newIndex;
    vars.overwrite = true;
    return tl.tweenTo(time, vars);
  }
  tl.next = (vars) => toIndex(curIndex + 1, vars);
  tl.previous = (vars) => toIndex(curIndex - 1, vars);
  tl.current = () => curIndex;
  tl.toIndex = (index, vars) => toIndex(index, vars);
  tl.times = times;
  tl.progress(1, true).progress(0, true); // pre-render for performance
  if (config.reversed) {
    tl.vars.onReverseComplete();
    tl.reverse();
  }
  return tl;
}

const graphic = (function() {
  let isFirstPlay = true; // If the graphic has been played at least once
  const queue = []; // All the animtions that need to be ran

  const graphic = document.querySelector("main");
  const [path] = graphic.querySelectorAll("svg path");
  const title = graphic.querySelector("svg .title"); // <tspan>
  const subtitle = graphic.querySelector("svg .subtitle"); // <tspan>
  const sakura = graphic.querySelector(".sakura");
  const graphics = document.querySelectorAll(".graphic");
  const stop1 = graphic.querySelector("#stop1");
  const stop2 = graphic.querySelector("#stop2");
  const details = graphic.querySelector(".details");
  const penlights = graphic.querySelectorAll(".penlight");
  const orb = graphic.querySelector(".orb");
  const bow = graphic.querySelector(".bow");
  const pickDetails = [penlights, [orb], [bow]];
  const sponsorContainer = graphic.querySelector(".sponsor-container");
  const sponsors = graphic.querySelectorAll(".sponsor");
  
  let sponsorPadding = 25;
  
  const sponsorMap = {
    'cosplayshop': sponsors[0],
    'cwm': sponsors[1],
    'icl': sponsors[2],
    'ncc': sponsors[3],
    'nyx': sponsors[4],
    'self-made': sponsors[5],
    'slojd-detaljer': sponsors[6],
    'steadlr': sponsors[7],
    'toc': sponsors[8],
    'wakuwaku': sponsors[9],
    'ecg': sponsors[10]
  }
  
  let showSponsors = [];

  // Shuffle pickDetials
  for (let i = pickDetails.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pickDetails[i], pickDetails[j]] = [pickDetails[j], pickDetails[i]];
  }

  let baseStart = 0.6;
  let textDelay = 0.3;
  let sponsorDelay = textDelay + 0.2;

  let animationQueue = Promise.resolve(); // Used to chain animations together and ensure they run in order

  // Start region
  const startAnimation = new gsap.timeline({
    duration: 1,
    ease: "power1.out",
    paused: true,
  });
  startAnimation
    .fromTo(
      graphics,
      { opacity: 0 },
      { opacity: 1, duration: 0.5, ease: "power1.out" },
      0,
    )
    .fromTo(
      sakura,
      { scale: 0, transformOrigin: "center" },
      { scale: 1, duration: 0.5, ease: "power1.out" },
      0,
    )
    .fromTo(
      sakura,
      { rotation: -90 },
      { rotation: 3, ease: "power4.out", duration: 0.8 },
      0,
    )
    .fromTo(
      [path],
      { x: 0, clipPath: "inset(0% 100% 0% 0%)" },
      {
        x: 0,
        clipPath: "inset(0% 0% 0% 0%)",
        duration: 0.9,
        ease: "power1.out",
      },
      baseStart,
    )
    .fromTo(
      [title, subtitle],
      { x: 0, clipPath: "inset(0% 100% 0% 0%)" },
      {
        x: 0,
        clipPath: "inset(0% 0% 0% 0%)",
        duration: 0.7,
        ease: "power1.out",
      },
      baseStart + textDelay,
    ).fromTo(sponsorContainer, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "power1.out" }, baseStart + sponsorDelay)
    .fromTo(
      details,
      { opacity: 0 },
      { opacity: 1, duration: 0.3, ease: "power1.out" },
      ">-0.3",
    );

  let sponsorAnimation;

  const idleAnimation = new gsap.timeline({
    paused: true,
  });

  // Idle
  idleAnimation
    .fromTo(
      sakura,
      { rotation: 3 },
      { rotation: -3, duration: 1, ease: "sine.inOut", yoyo: true, repeat: -1 },
      0.8,
    )
    .fromTo(
      stop1,
      { attr: { offset: "20%" } },
      {
        attr: { offset: "40%" },
        duration: 6,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
      },
      0.8,
    )
    .fromTo(
      stop2,
      { attr: { offset: "80%" } },
      {
        attr: { offset: "100%" },
        duration: 6,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
      },
      0.8,
    );

  for (let i = 0; i < penlights.length; i++) {
    let penlight = penlights[i];
    idleAnimation.fromTo(
      penlight,
      { y: 0 },
      { y: -10, duration: 2, ease: "sine.inOut", yoyo: true, repeat: -1 },
      0.8 + i * 0.2,
    );
  }

  idleAnimation.fromTo(
    orb,
    { y: 0, rotation: 180 },
    {
      y: -8,
      rotation: 185,
      duration: 2,
      ease: "sine.inOut",
      yoyo: true,
      repeat: -1,
    },
    0.8,
  );
  idleAnimation.fromTo(
    bow,
    { y: 0 },
    { y: -8, duration: 2, ease: "sine.inOut", yoyo: true, repeat: -1 },
    0.8,
  );

  const stopAnimation = new gsap.timeline({
    duration: 1,
    ease: "power1.out",
    paused: true,
    overwrite: true,
  });
  stopAnimation
    .to(sponsorContainer, { opacity: 0, duration: 0.2, ease: "power1.out" }, 0)
    .to(graphics, { opacity: 1, duration: 0.5, ease: "power1.out" }, 0)
    .to(details, { opacity: 0, duration: 0.3, ease: "power1.out" }, 0)
    .to(details, { y: 10, duration: 0.3, ease: "sine.inOut" }, 0)
    .to(
      [title, subtitle],
      { clipPath: "inset(0% 100% 0% 0%)", duration: 0.7, ease: "power1.out" },
      0,
    )
    .to(
      [path],
      { clipPath: "inset(0% 100% 0% 0%)", duration: 0.8, ease: "power1.out" },
      "<" + textDelay,
    )
    .to(
      sakura,
      {
        scale: 0,
        transformOrigin: "center",
        duration: 0.45,
        ease: "power1.out",
      },
      ">",
    )
    .to(sakura, { rotation: -90, ease: "power4.out", duration: 0.6 }, "<");

  const nextAnimation = new gsap.timeline({
    duration: 1,
    ease: "power1.out",
    paused: true,
  });
  nextAnimation
    .fromTo(details, { y: 0 }, { y: 10, duration: 0.3, ease: "sine.inOut" }, 0)
    .to(details, { opacity: 0, duration: 0.3, ease: "power1.out" }, 0)
    .to(sponsorContainer, { opacity: 0, duration: 0.1, ease: "power1.out" }, 0)
    .to(
      [title, subtitle],
      {
        x: 0,
        clipPath: "inset(0% 100% 0% 0%)",
        duration: 0.7,
        ease: "power1.out",
      },
      0,
    )
    .to(
      [path],
      {
        x: 0,
        clipPath: "inset(0% 100% 0% 0%)",
        duration: 0.8,
        ease: "power1.out",
      },
      textDelay,
    )
    .addPause(0.8, () => {
      let [titleText, subtitleText, selectedSponsors] = queue.shift();
      updateText(titleText, subtitleText, selectedSponsors);
      if (showSponsors.length > 1) {
        sponsorAnimation = horizontalLoop(showSponsors, {
          speed: 1,
          repeat: -1,
          paddingRight: sponsorPadding,
        });
      }
      nextAnimation.resume();
    })
    .delay(0.8)
    .to([path], {
      clipPath: "inset(0% 0% 0% 0%)",
      duration: 0.8,
      ease: "power1.out",
    })
    .to(
      [title, subtitle],
      { clipPath: "inset(0% 0% 0% 0%)", duration: 0.7, ease: "power1.out" },
      "<" + textDelay,
    )
    .to(details, { opacity: 1, duration: 0.3, ease: "power1.out" }, ">-0.3")
    .to(sponsorContainer, { opacity: 1, duration: 0.2, ease: "power1.out" }, '>')
    .fromTo(
      details,
      { y: 10 },
      { y: 0, duration: 0.5, ease: "sine.inOut" },
      "<",
    );

  // Initlizes the graphic and attaches required CasparCG HTML template functions
  (function () {
    window["update"] = (raw) => update(raw);
    window["play"] = play;
    window["stop"] = stop;
  })();

  function updateText(titleText, subtitleText, selectedSponsors) {
    title.textContent = titleText;
    subtitle.textContent = subtitleText;

    let titleSize = title.getBBox();
    let titleLength = titleSize.width;
    let subtitleSize = subtitle.getBBox();
    let subtitleLength = subtitleSize.width;
    let posX = parseFloat(title.getAttribute("x"));
    let longest = Math.max(titleLength, subtitleLength);
    longest += 350;

    let pathDef = `M60 10 H${posX + longest + 10} q10,0 10,10 V130 q0,10 -10, 10 H60 q-10,0 -10,-10 V20 q0,-10 10,-10 Z`;
    path.setAttribute("d", pathDef);
    gsap.set(details, { x: longest - 125 });
    gsap.set(pickDetails, { opacity: 0 });
    gsap.set(sponsorContainer, { x: longest - 40 });
    const next = pickDetails.shift();
    pickDetails.push(next);
    gsap.set(next, { opacity: 1 });
    
    gsap.set(sponsors, { display: "none", paddingRight: 0 });
    
    showSponsors = [];
    for (let sponsor of selectedSponsors) {
      if (sponsorMap[sponsor]) {
        gsap.set(sponsorMap[sponsor], { display: "block" });
        showSponsors.push(sponsorMap[sponsor]);
      }
    }
  }

  // Handles setting up and adding data to the graphic
  // @param {string} raw - The raw data sent from the CasparCG server
  function update(raw) {
    if (raw.startsWith("{")) {
      let data = JSON.parse(raw);
      let titleText = data.title;
      let subtitleText = data.subtitle;
      if (!titleText) titleText = "";
      if (!subtitleText) subtitleText = "";

      raw = `${data.title},${data.subtitle},${data.sponsors ? data.sponsors.join("|") : ""}`;
    }

    let [titleText, subtitleText, selectedSponsors] = raw.split(",");
    selectedSponsors = selectedSponsors ? selectedSponsors.split("|") : [];

    queue.push([titleText, subtitleText, selectedSponsors]);

    if (!isFirstPlay) {
      play(); // Super conductor is weird :/
    }
  }

  // Handles if the graphic can be animated in or not
  function play() {
    if (queue.length > 0) {
      if (isFirstPlay) {
        animationQueue = animationQueue.then(() => {
          return new Promise((resolve) => {
            try {
              sponsorAnimation.kill(0);
            } catch (e) {
            }
            
            startAnimation.eventCallback("onComplete", () => {
              resolve();
            });
            let [titleText, subtitleText, selectedSponsors] =
              queue.shift();
            updateText(titleText, subtitleText, selectedSponsors);
            startAnimation.restart();
            gsap.set(showSponsors, { opacity: 0, display: 'none' });
            if (showSponsors.length == 1) {
              gsap.set(showSponsors[0], { display: 'block' });
              gsap.to(showSponsors[0], { opacity: 1, duration: 0.5, ease: "power1.out" });
            }
            if (showSponsors.length == 2) {
              sponsorAnimation = gsap.timeline({
                repeat: -1,
              }).set(showSponsors[0], { display: 'block' })
              .to(showSponsors[0], { opacity: 1, duration: 0.5, ease: "power1.out" }, 0)
              .to(showSponsors[0], { opacity: 0, duration: 0.5, ease: "power1.out" }, '>3')
              .set(showSponsors[0], { display: 'none' })
              .set(showSponsors[1], { display: 'block' })
              .to(showSponsors[1], { opacity: 1, duration: 0.5, ease: "power1.out" }, ">")
              .to(showSponsors[1], { opacity: 0, duration: 0.5, ease: "power1.out" }, '>3')
              .set(showSponsors[1], { display: 'none' });
            } else if (showSponsors.length > 2) {
              sponsorAnimation = gsap.timeline({
                repeat: -1,
              })
              for (let i = 0; i < showSponsors.length; i++) {
                let sponsor = showSponsors[i];
                sponsorAnimation.set(sponsor, { display: 'block' })
                .to(sponsor, { opacity: 1, duration: 0.5, ease: "power1.out" }, '>')
                .to(sponsor, { opacity: 0, duration: 0.5, ease: "power1.out" }, '>3')
                .set(sponsor, { display: 'none' }, '>');
              }
            }
            idleAnimation.restart();
          });
        });

        isFirstPlay = false;
      } else {
        animationQueue = animationQueue.then(() => {
          return new Promise((resolve) => {
            nextAnimation.eventCallback("onComplete", () => {
              resolve();
            });
            nextAnimation.restart();
          });
        });
      }
    }
  }

  // Determines if the graphic can be animated off or not
  function stop() {
    animationQueue = animationQueue.then(() => {
      return new Promise((resolve) => {
        
        stopAnimation.eventCallback("onComplete", () => {
          try {
            sponsorAnimation.kill(0);
          } catch (e) {
          }
          idleAnimation.pause(0);
          isFirstPlay = true;
          resolve();
        });
        stopAnimation.restart();
      });
    });
  }

  return {};
})();