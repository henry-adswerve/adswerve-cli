A command line interface for Further.

## Installation

First, install the package globally on your system:

```sh
$ cd into where you cloned the CLI
$ npm install -g
$ npm link
```

## Supported commands

### `$ ads generate`

Starts the test generator script.

```sh
$ ads generate
```

### `$ ads build`

Shorthand for compiling test code.

```sh
$ ads build test-label // ex. cfa-14
```

## Plugins

A collection of commonly used functions/helpers to make it easier to reuse functionality across tests without the need to copy/paste.

```js
import Flickerlessly from '../../../utils/flickerlessly.js'; // import Flickerlessly
// import object from '../../../utils/objectName.js'
```


### `Flickerlessly`

Flickerlessly is a tiny JavaScript library that helps detecting any specified HTML element as soon as it appears on the page. It is one of the most performant ways for DOM element detection thanks to the `keyframes` animation technique. This approach successfully replaces the DOM polling with `setTimeout`/`setInterval` that drains device resources or `MutationObserver` that has browser limitations and may be a less performant solution. 

```js
Flickerlessly.onReady({
    selector: '.mySelector', // Change this to your actual target selector
    success: function () {
        init(); // Run callback
    },
    persist: false // Set to true if you need to keep checking
});
```

### `trackEvent`

trackEvent.js provides a wrapper to replicate the legacy adobe.target.trackEvent() method. Since the Web SDK does not have a native trackEvent function, this utility uses the decisioning.propositionDisplay event type to pass data to the Target profile.
```js
let targetData = {
          "profile.demandbase_isp": _satellite.getVar("demandbase_isp"),
          "profile.demandbase_city": _satellite.getVar("demandbase_city"),
          "profile.demandbase_state": _satellite.getVar("demandbase_state"),
          "profile.demandbase_country": _satellite.getVar("demandbase_country"),
          "profile.demandbase_audience": _satellite.getVar("demandbase_audience"),
          "profile.demandbase_industry": _satellite.getVar("demandbase_industry"),
          "profile.demandbase_web_site": _satellite.getVar("demandbase_web_site"),
          "profile.demandbase_parent_name": _satellite.getVar("demandbase_parent_name"),
          "profile.demandbase_primary_sic": _satellite.getVar("demandbase_primary_sic")
       }

asWebSdkUtils.trackEvent(targetData)

// You can alternatively pass data to a certain mbox by adding it as a parameter (string)
asWebSdkUtils.trackEvent(targetData, 'my-other-mbox')
```