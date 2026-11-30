(function () {
    window.goatcounter = {
        allow_frame: false,
        path: function (p) { return location.host + "/404.html?" + p }
    };
    function filter() {
        if ('visibilityState' in document && document.visibilityState === 'prerender')
            return 'visibilityState';
        if (!goatcounter.allow_frame && location !== parent.location)
            return 'frame';
        if (!goatcounter.allow_local && location.hostname.match(/(localhost$|^127\.|^10\.|^172\.(1[6-9]|2[0-9]|3[0-1])\.|^192\.168\.|^0\.0\.0\.0$)/))
            return 'localhost';
        if (!goatcounter.allow_local && location.protocol === 'file:')
            return 'localfile';
        if (localStorage && localStorage.getItem('skipgc') === 't')
            return 'disabled with #toggle-goatcounter';
        return false;
    }
    if (!filter() && !sessionStorage.getItem("doNotTrack") && !localStorage.getItem("doNotTrack")) {
        s = document.createElement("script");
        s.src = "/count.js";
        s.setAttribute("data-goatcounter", "https://lll69.goatcounter.com/count");
        s.setAttribute("defer", "");
        s.setAttribute("async", "");
        document.head.appendChild(s);
    } else {
        console.log(filter());
    }
    document.querySelector("script[src='/counter2.js']").remove();
})();