# LAndroid-Web

Play **Android 14 (Upside Down Cake) and Android 15 (Vanilla Ice Cream) / 16 (Baklava) Easter Egg** game online!

[Click here to play Android 14(U) Easter Egg](https://landroid.js.org/player.html)

[Click here to play Android 15(V) Easter Egg](https://landroid.js.org/player15.html)

[Click here to play Android 16(Baklava) Easter Egg](https://landroid.js.org/player15.html#is16=1)

[Android 14/15/16 Easter Egg Planet Viewer](https://landroid.js.org/viewer.html)

[Fullscreen / Other Versions of Android Easter Eggs](https://landroid.js.org/eggs/)

[17Preview Easter Egg Planet Viewer](https://landroid.js.org/viewer17.html)

## Introduction

Play Android 14 (Upside Down Cake) and Android 15 (Vanilla Ice Cream) Easter Egg game in your browser with LAndroid-Web, no download required.

At the bottom left, you can see the current coordinates and speed of the spacecraft, as well as the planet that is landing.  
At the top left, you can see the name, class, radius, mass of the star closest to your location, as well as the number of bodies that orbit it.

By using the above information, you can use the spaceship to search for celestial bodies in the orbit of a star and then land. You can even crash into a celestial body if you want to.

## Advanced options

[Advanced options](https://landroid.js.org/)

## Notes on FPS, vFPS, cFPS

Below is an introduction to the FPS, vFPS, and cFPS displayed in the top left corner of 14/15/16 Easter Eggs.

* FPS: The frame rate at which the screen renders, which determines how smooth the visuals are.
* vFPS: The number of simulated frames per second in the virtual world. If the number is too low, physics simulations might run into bugs. Currently, it's capped at 41 or higher to avoid physics simulation bugs, even if the screen's rendering frame rate is lower than this.
* cFPS: The number of frames the virtual world simulates per real second. This number increases if you set a multiplier. The higher the number, the more load on the CPU. This number only shows up with controls in 15/16 Easter Egg.

## Notes on the bottom-right controls in 15/16 Easter Egg

To make it easier to play, a widget was added to the bottom right corner of the 15/16 Easter Egg. You can show the widget by scrolling your mouse wheel or using two fingers on the touchscreen. The widget will automatically hide after 2 seconds of inactivity.

* Speed Control: Set the speed of the virtual world here, from 0.05x to 50.95x.
* Zoom Control: Choose from Fixed zoom, Dynamic zoom, or Manual zoom.
    - Fixed zoom: This is the default option. Zoom is fixed and can't be adjusted with the mouse wheel or two fingers.
    - Dynamic zoom: Zoom changes based on the distance to the nearest planet. In the 16 (Baklava) Easter Egg, this option is automatically applied when autopilot is on.
    - Manual zoom: Zoom freely using the mouse wheel or two fingers.
* Auto Pilot: Set whether to enable auto-driving. This option is available in both 15/16 Easter Eggs.
* Pause: Check this to pause the game. After that, you can switch to other browser tabs or move the browser to the background. Note that on mobile devices, tabs left in the background for too long may be closed by the browser.

## Browser Requirements

Some very old browsers, like those from decades ago, might not be able to use this site properly. Check the [Browser Requirements](static/browsers.md) page for details.

If you want to add support for your old browser or platform, you can get in touch through [GitHub Issues](https://github.com/lll69/landroid-web/issues).

## License
This project is licensed under the [Apache License 2.0](https://www.apache.org/licenses/LICENSE-2.0.html). This project is not affiliated with Android or Google.
