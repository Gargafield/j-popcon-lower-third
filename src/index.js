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

const graphic = (function() {
    let isFirstPlay = true; // If the graphic has been played at least once
    const queue = []; // All the animtions that need to be ran
    
    const graphic = document.querySelector('main');
    const [path] = graphic.querySelectorAll('svg path');
    const title = graphic.querySelector('svg .title'); // <tspan>
    const subtitle = graphic.querySelector('svg .subtitle'); // <tspan>
    const sakura = graphic.querySelector('.sakura');
    const graphics = document.querySelectorAll('.graphic');
    const stop1 = graphic.querySelector('#stop1');
    const stop2 = graphic.querySelector('#stop2');
    const details = graphic.querySelector('.details');
    const penlights = graphic.querySelectorAll('.penlight');
    const orb = graphic.querySelector('.orb');
    const bow = graphic.querySelector('.bow');
    const pickDetails = [
        penlights,
        [orb],
        [bow]
    ]
    
    // Shuffle pickDetials
    for (let i = pickDetails.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pickDetails[i], pickDetails[j]] = [pickDetails[j], pickDetails[i]];
    }

    let baseStart = 0.6;
    let textDelay = 0.3;
    
    let animationQueue = Promise.resolve(); // Used to chain animations together and ensure they run in order
    
    const startAnimation = new gsap.timeline({
        duration: 1, 
        ease: 'power1.out',
        paused: true
    });
    startAnimation
        .fromTo(graphics, {opacity: 0}, {opacity: 1, duration: 0.5, ease: 'power1.out'}, 0)
        .fromTo(sakura, {scale: 0,  transformOrigin: 'center'}, {scale: 1, duration: 0.5, ease: 'power1.out'}, 0)
        .fromTo(sakura, {rotation: -90}, {rotation: 3, ease: 'power4.out', duration: 0.8}, 0)
        .fromTo([path], {x: 0, clipPath: 'inset(0% 100% 0% 0%)'}, {x: 0, clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, ease: 'power1.out' }, baseStart)
        .fromTo([title, subtitle], {x: 0, clipPath: 'inset(0% 100% 0% 0%)'}, {x: 0, clipPath: 'inset(0% 0% 0% 0%)', duration: 0.7, ease: 'power1.out' }, baseStart + textDelay)
        .fromTo(details, {opacity: 0}, {opacity: 1, duration: 0.3, ease: 'power1.out'}, '>-0.3');
    
    const idleAnimation = new gsap.timeline({
        paused: true
    });
    
    // Idle
    idleAnimation.fromTo(sakura, {rotation: 3}, {rotation: -3, duration: 1, ease: 'sine.inOut', yoyo: true, repeat: -1}, 0.8)
        .fromTo(stop1, { attr: {offset: '20%'} }, { attr: { offset: '40%' }, duration: 6, ease: 'sine.inOut', yoyo: true, repeat: -1}, 0.8)
        .fromTo(stop2, { attr: {offset: '80%'} }, { attr: { offset: '100%' }, duration: 6, ease: 'sine.inOut', yoyo: true, repeat: -1}, 0.8);
    
    for (let i = 0; i < penlights.length; i++) {
        let penlight = penlights[i];
        idleAnimation.fromTo(penlight, {y: 0}, {y: -10, duration: 2, ease: 'sine.inOut', yoyo: true, repeat: -1}, 0.8 + i * 0.2);
    }
    
    idleAnimation.fromTo(orb, {y: 0, rotation: 180}, {y: -8, rotation: 185, duration: 2, ease: 'sine.inOut', yoyo: true, repeat: -1}, 0.8);
    idleAnimation.fromTo(bow, {y: 0}, {y: -8, duration: 2, ease: 'sine.inOut', yoyo: true, repeat: -1}, 0.8);
    
    const stopAnimation = new gsap.timeline({
        duration: 1, 
        ease: 'power1.out',
        paused: true,
        overwrite: true
    });
    stopAnimation
        .to(graphics, {opacity: 1, duration: 0.5, ease: 'power1.out'}, 0)
        .to(details, {opacity: 0, duration: 0.3, ease: 'power1.out'}, 0)
        .to(details, { y: 10, duration: 0.3, ease: 'sine.inOut'}, 0)
        .to([title, subtitle], {clipPath: 'inset(0% 100% 0% 0%)', duration: 0.7, ease: 'power1.out' }, 0)
        .to([path], {clipPath: 'inset(0% 100% 0% 0%)', duration: 0.8, ease: 'power1.out'},  "<" + textDelay)
        .to(sakura, {scale: 0,  transformOrigin: 'center', duration: 0.45, ease: 'power1.out'}, '>')
        .to(sakura, {rotation: -90, ease: 'power4.out', duration: 0.6}, '<')
        
    const nextAnimation = new gsap.timeline({
        duration: 1, 
        ease: 'power1.out',
        paused: true
    });
    nextAnimation
        .fromTo(details, { y: 0 }, { y: 10, duration: 0.3, ease: 'sine.inOut'}, 0)
        .to(details, {opacity: 0, duration: 0.3, ease: 'power1.out'}, 0)
        .to([title, subtitle], {x: 0, clipPath: 'inset(0% 100% 0% 0%)', duration: 0.7, ease: 'power1.out' }, 0)
        .to([path], {x: 0, clipPath: 'inset(0% 100% 0% 0%)', duration: 0.8, ease: 'power1.out' }, textDelay)
        .addPause(0.8, () => {
            let [titleText, subtitleText] = queue.shift();
            updateText(titleText, subtitleText);
            nextAnimation.resume();
        })
        .delay(0.8)
        .to([path], {clipPath: 'inset(0% 0% 0% 0%)', duration: 0.8, ease: 'power1.out' })
        .to([title, subtitle], {clipPath: 'inset(0% 0% 0% 0%)', duration: 0.7, ease: 'power1.out' }, "<" + textDelay)
        .to(details, {opacity: 1, duration: 0.3, ease: 'power1.out'}, '>-0.3')
        .fromTo(details, { y: 10 }, { y: 0, duration: 0.5, ease: 'sine.inOut'}, '<');

    // Initlizes the graphic and attaches required CasparCG HTML template functions
    (function() {
        window['update'] = (raw) => update(raw);
        window['play'] = play;
        window['stop'] = stop;
    })();
    
    function updateText(titleText, subtitleText) {
        title.textContent = titleText;
        subtitle.textContent = subtitleText;
        
        let titleSize = title.getBBox();
        let titleLength = titleSize.width;
        let subtitleSize = subtitle.getBBox();
        let subtitleLength = subtitleSize.width;
        let posX = parseFloat(title.getAttribute('x'));
        let longest = Math.max(titleLength, subtitleLength);
        
        let pathDef = `M60 10 H${posX + longest + 10} q10,0 10,10 V130 q0,10 -10, 10 H60 q-10,0 -10,-10 V20 q0,-10 10,-10 Z`
        path.setAttribute('d', pathDef);
        gsap.set(details, {x: longest - 125});
        gsap.set(pickDetails, { opacity: 0 });
        const next = pickDetails.shift();
        pickDetails.push(next);
        gsap.set(next, {opacity: 1});
    }
    
    // Handles setting up and adding data to the graphic
    // @param {string} raw - The raw data sent from the CasparCG server
    function update(raw) {
        
        if (raw.startsWith('{')) {
            let data = JSON.parse(raw);
            let titleText = data.title;
            let subtitleText = data.subtitle;
            if (!titleText) titleText = '';
            if (!subtitleText) subtitleText = '';
            
            raw = `${data.title},${data.subtitle}`;
        }
        
        let [titleText, subtitleText] = raw.split(',');
        queue.push([titleText, subtitleText]);
        
        if (!isFirstPlay) {
            play(); // Super conductor is weird :/
        }  
    }

    // Handles if the graphic can be animated in or not
    function play() {
        if(queue.length > 0) {
            if (isFirstPlay) {
                animationQueue = animationQueue.then(() => {
                    return new Promise(resolve => {
                        startAnimation.eventCallback('onComplete', () => {
                            resolve();
                        });
                        let [titleText, subtitleText] = queue.shift();
                        updateText(titleText, subtitleText);
                        startAnimation.restart();
                        idleAnimation.restart();
                    });
                });
                
                isFirstPlay = false;   
            } else {
                animationQueue = animationQueue.then(() => {
                    return new Promise(resolve => {
                        nextAnimation.eventCallback('onComplete', () => {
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
            return new Promise(resolve => {
                stopAnimation.eventCallback('onComplete', () => {
                    idleAnimation.pause(0);
                    isFirstPlay = true;
                    resolve();
                });
                stopAnimation.restart();
            });
        });
    }
    
    return { }
})();