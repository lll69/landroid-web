import './fonts';
import "es7-object-polyfill";

import * as ReactDOM from 'react-dom/client';
import ViewerApp from './ViewerApp';

ReactDOM.createRoot(document.getElementById("root")!).render(
    <ViewerApp in17 />
);

const script = document.createElement("script");
script.src = "/counter.js";
script.defer = script.async = true;
document.head.appendChild(script);
