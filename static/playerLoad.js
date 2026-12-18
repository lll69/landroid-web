(function () {
    var loadingElement = document.getElementById("loading");
    var unsupportedFeatures = [];
    if (typeof BigInt === "undefined") {
        unsupportedFeatures.push("BigInt");
    }
    if (typeof Object.entries === "undefined") {
        unsupportedFeatures.push("Object.entries");
    }
    if (typeof ResizeObserver === "undefined") {
        unsupportedFeatures.push("ResizeObserver");
    }
    if (typeof PointerEvent === "undefined") {
        unsupportedFeatures.push("PointerEvent");
    }
    if (unsupportedFeatures.length > 0) {
        if (!loadingElement) {
            alert("Your browser does not support the following features: " + unsupportedFeatures.join(", ") + ".\nThese features may be required for some parts of this app. Consider updating your browser.");
        } else {
            var text = document.createElement("p");
            text.innerHTML = "Your browser does not support the following features:";
            loadingElement.innerHTML = "";
            loadingElement.appendChild(text);
            var list = document.createElement("ul");
            unsupportedFeatures.forEach(function (feature) {
                var item = document.createElement("li");
                item.innerHTML = feature;
                list.appendChild(item);
            });
            loadingElement.appendChild(list);
            text = document.createElement("p");
            text.innerHTML = "These features may be required for this app. Consider updating your browser.";
            loadingElement.appendChild(text);
            text = document.createElement("p");
            text.innerHTML = "The game is still loading...<br>If it still hasn't loaded after a few minutes, your browser might be too old.";
            loadingElement.appendChild(text);
        }
    }
})();
