import { argv } from 'node:process';
import { readFileSync } from 'node:fs';
import { renderToString } from 'react-dom/server';
import ViewerApp from './ViewerApp';
import EggsApp from './eggs/EggsApp';
import { Backdrop, CircularProgress, Link } from '@mui/material';

const manifest = JSON.parse(argv[2]);
const result: string[][] = [];

function renderViewer(outputName: string, is17: boolean, titlePrefix: string, descPart: string, scriptName: string) {
    const html = "<!DOCTYPE html>\n" + renderToString(
        <html>
            <head>
                <meta httpEquiv="content-type" content="text/html; charset=utf-8" />
                <meta name="viewport" content="width=device-width,initial-scale=1" />
                <title>{titlePrefix} Easter Egg Planet Viewer</title>
                <link rel="shortcut icon" type="image/svg+xml" href="favicon.svg" />
                <meta name="description" content={`Check the daily content of ${descPart}, including the names, types, and total numbers of stars and planets. You can also view the content for past or future days.`} />
            </head>
            <body>
                <div id="root">
                    <ViewerApp P in17={is17} />
                    <noscript><center>You need to enable JavaScript to run this app.</center></noscript>
                </div>
                <script src="playerLoad.js"></script>
                {(manifest[scriptName] as string[]).map(src => <script src={src}></script>)}
            </body>
        </html>
    );
    result.push([outputName, html]);
}

function renderEggsApp() {
    const html = "<!DOCTYPE html>\n" + renderToString(
        <html>
            <head>
                <meta httpEquiv="content-type" content="text/html; charset=utf-8" />
                <meta name="viewport" content="width=device-width,initial-scale=1" />
                <title>Android Easter Eggs Online</title>
                <link rel="shortcut icon" type="image/svg+xml" href="/favicon.svg" />
                <meta name="description" content="This project contains different versions of Android Easter eggs, intended to organize the various versions of Android Easter eggs. The goal is to allow most devices to experience different versions of the Easter eggs on the web." />
                <style>{`
html, body {
width: 100%;
height: 100%;
margin: 0;
overflow: hidden;
}
#iframe-backdrop:not([hidden]) {
position: fixed;
width: 100%;
height: 100%;
}
.animatable-left, .animatable-mid, .animatable-right {
position: fixed;
width: 100%;
height: 100%;
transition: transform 0.2s ease-out;
`/*overflow: auto;*/ + `
}
.animatable-left {
transform: translate(-100%, 0);
}
.animatable-mid {
transform: translate(0%, 0);
}
.animatable-right {
transform: translate(100%, 0);
}
`}</style>
            </head>
            <body>
                <div id="root" className="animatable-mid">
                    <Backdrop
                        sx={(theme) => ({ color: "#fff", zIndex: theme.zIndex.drawer + 1, opacity: "1 !important", backdropFilter: "blur(4px)" })}
                        open>
                        <CircularProgress color="inherit" />
                    </Backdrop>
                    <EggsApp P />
                </div>
                <div id="egg-content" className="animatable-right"></div>
                <div id="egg-content3" className="animatable-right"></div>
                <div id="iframe-backdrop" hidden>
                    <Backdrop
                        sx={(theme) => ({ color: "#fff", zIndex: theme.zIndex.drawer + 1, opacity: "1 !important" })}
                        open>
                        <CircularProgress color="inherit" />
                    </Backdrop>
                </div>
                <script src="/playerLoad.js"></script>
                {(manifest["eggs/index"] as string[]).map(src => <script src={"/" + src}></script>)}
                <script defer async src="/counter.js"></script>
            </body>
        </html>
    );
    result.push(["eggs/index.html", html]);
}

function renderPlayer() {
    const html = "<!DOCTYPE html>\n" + renderToString(
        <html style={{ "colorScheme": "light dark" }}>
            <head>
                <meta httpEquiv="content-type" content="text/html; charset=utf-8" />
                <meta name="viewport" content="width=device-width,initial-scale=1" />
                <title>LAndroid 14(U) Easter Egg Simulator</title>
                <meta name="description" content="LAndroid - Play Android 14(U) Easter Egg game online in the browser!" />
                <link rel="shortcut icon" type="image/svg+xml" href="favicon.svg" />
                <style dangerouslySetInnerHTML={{ __html: readFileSync("./static/player.css", "utf-8") }}></style>
            </head>
            <body>
                <noscript>You need to enable JavaScript to run this app.</noscript>
                <div id="app" className="fill">
                    <canvas id="canvasMain" className="canvas fill" hidden></canvas>
                    <pre id="topText" className="top-text" hidden></pre>
                    <pre id="bottomText" className="bottom-text" hidden></pre>
                    <div id="loading" className="loading">Loading...</div>
                </div>
                <script src="playerLoad.js"></script>
                {(manifest.player as string[]).map(src => <script src={src}></script>)}
                <script defer async src="/counter.js"></script>
            </body>
        </html>
    );
    result.push(["player.html", html]);
}

function renderPlayer15() {
    const html = "<!DOCTYPE html>\n" + renderToString(
        <html style={{ "colorScheme": "light dark" }}>
            <head>
                <meta httpEquiv="content-type" content="text/html; charset=utf-8" />
                <meta name="viewport" content="width=device-width,initial-scale=1" />
                <title>LAndroid 15(V)/16(Baklava) Easter Egg Simulator</title>
                <meta name="description" content="LAndroid - Play Android 15(V)/16(Baklava) Easter Egg game online in the browser!" />
                <link rel="shortcut icon" type="image/svg+xml" href="favicon15.svg" />
                <style dangerouslySetInnerHTML={{ __html: readFileSync("./static/player.css", "utf-8") }}></style>
                <style>{`
.speed-container-hide {
visibility: hidden;
}
`}</style>
            </head>
            <body>
                <noscript>You need to enable JavaScript to run this app.</noscript>
                <div id="app" className="fill">
                    <canvas id="canvasMain" className="canvas fill" hidden></canvas>
                    <div className="top-container" id="topContainer" hidden>
                        <pre id="topText" className="container-text container-text-15"></pre>
                    </div>
                    <div className="bottom-container" id="bottomContainer" hidden>
                        <pre id="autopilotText" className="container-text container-text-15 autopilot"></pre>
                        <pre id="bottomText" className="container-text container-text-15"></pre>
                    </div>
                    <div id="loading" className="loading">Loading...</div>
                    <div id="rightContainer" className="bottom-right-container controls-hidden">
                        <div style={{ textAlign: "right" }}><button id="speedButton">1.00x</button></div>
                        <select id="zoomSelect">
                            <option>Fixed zoom</option>
                            <option>Dynamic zoom</option>
                            <option>Manual zoom</option>
                        </select>
                        <br />
                        <label className="autopilot-label"><input type="checkbox" id="autopilotCheck" />Auto Pilot</label>
                        <br />
                        <label className="autopilot-label"><input type="checkbox" id="pauseCheck" />Pause</label>
                    </div>
                    <div id="autoPilotButton" className="autopilot-button"><span>AUTO</span></div>
                    <div id="speedContainerMask" className="speed-container-hide">
                        <table><tbody><tr><td>
                            <div id="speedContainer">
                                <div id="speedIntegral"></div>
                                <div id="speedContainerButton"><span id="butIntegral"></span><span id="butDecimal"></span>x</div>
                                <div id="speedDecimal"></div>
                            </div>
                        </td></tr></tbody></table>
                    </div>
                </div>
                <script src="playerLoad.js"></script>
                {(manifest.player15 as string[]).map(src => <script src={src}></script>)}
                <script defer async src="/counter.js"></script>
            </body>
        </html>
    );
    result.push(["player15.html", html]);
}

function render404() {
    const html = "<!DOCTYPE html>\n" + renderToString(
        <html style={{ "colorScheme": "light dark" }}>
            <head>
                <meta httpEquiv="content-type" content="text/html; charset=utf-8" />
                <meta name="viewport" content="width=device-width,initial-scale=1" />
                <title>404 Not Found</title>
                <link rel="shortcut icon" type="image/svg+xml" href="/favicon.svg" />
            </head>
            <body>
                <h1>404 Not Found</h1>
                <Link href="/">Back to Home</Link>
                <br />
                <Link href="/eggs/">Back to Eggs</Link>
                <script defer async src="/counter2.js"></script>
            </body>
        </html>
    );
    result.push(["404.html", html]);
}

function main() {
    renderViewer("viewer.html", false, "LAndroid 14/15/16", "LAndroid Easter Egg (Android 14 and Android 15/16 Easter Egg)", "viewer");
    renderViewer("viewer17.html", true, "17Preview", "17Preview Easter Egg", "viewer17");
    renderEggsApp();
    renderPlayer();
    renderPlayer15();
    render404();
}

main();
console.log(JSON.stringify(result));
