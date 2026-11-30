(function () {
    var loadingElement = document.getElementById("loading");
    var unsupportedFeatures = [];
    if (typeof BigInt === "undefined") {
        unsupportedFeatures.push("BigInt");
    }
    if (unsupportedFeatures.length > 0) {
        if (!loadingElement) {
            alert("Your browser does not support the following features: " + unsupportedFeatures + ".\nThese features are required for this app. Consider updating your browser.");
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
            text.innerHTML = "These features are required for this app. Consider updating your browser.";
            loadingElement.appendChild(text);
        }
    }
})();
