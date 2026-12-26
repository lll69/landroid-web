(function () {
    var loadingElement = document.getElementById("loading");
    var unsupportedFeatures = [];
    var requiredFeatures = [];
    var message = "";
    var i;
    var feature;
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
    try {
        new Function("(()=>{})");
    } catch (_) {
        requiredFeatures.push("Arrow Functions");
    }
    try {
        new Function("1**2");
    } catch (_) {
        requiredFeatures.push("Exponentiation");
    }
    if (requiredFeatures.length > 0 || unsupportedFeatures.length > 0) {
        if (!loadingElement) {
            if (requiredFeatures.length > 0) {
                message += "Your browser does not support the following required features: " + requiredFeatures.join(", ");
                message += ".\nThese features are required for this app.\n\n";
            }
            if (unsupportedFeatures.length > 0) {
                message += "Your browser does not support the following features: " + unsupportedFeatures.join(", ");
                message += ".\nThese features may be required for some parts of this app.\n\n";
            }
            alert(message + "Consider updating your browser.");
        } else {
            var text, list, item;
            if (requiredFeatures.length > 0 || unsupportedFeatures.length > 0) {
                loadingElement.innerHTML = "";
            }
            if (requiredFeatures.length > 0) {
                text = document.createElement("p");
                text.innerHTML = "Your browser does not support the following required features:";
                loadingElement.appendChild(text);
                list = document.createElement("ul");
                for (i = 0; i < requiredFeatures.length; i++) {
                    feature = requiredFeatures[i];
                    item = document.createElement("li");
                    item.innerHTML = feature;
                    list.appendChild(item);
                }
                loadingElement.appendChild(list);
                text = document.createElement("p");
                text.innerHTML = "These features are required for this app. Consider updating your browser.";
                loadingElement.appendChild(text);
            }
            if (unsupportedFeatures.length > 0) {
                text = document.createElement("p");
                text.innerHTML = "Your browser does not support the following features:";
                loadingElement.appendChild(text);
                list = document.createElement("ul");
                for (i = 0; i < unsupportedFeatures.length; i++) {
                    feature = unsupportedFeatures[i];
                    item = document.createElement("li");
                    item.innerHTML = feature;
                    list.appendChild(item);
                };
                loadingElement.appendChild(list);
                text = document.createElement("p");
                text.innerHTML = "These features may be required for this app. Consider updating your browser.";
                loadingElement.appendChild(text);
            }
            if (requiredFeatures.length <= 0) {
                text = document.createElement("p");
                text.innerHTML = "The game is still loading...<br>If it still hasn't loaded after a few minutes, your browser might be too old or your internet connection is bad.";
                loadingElement.appendChild(text);
            }
        }
    }
})();
