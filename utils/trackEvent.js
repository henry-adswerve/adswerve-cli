/**
 * Replicates Adobe Target trackEvent for WebSDK (Alloy)
 * Sends custom profile/mbox data via decisioning.propositionDisplay
 */
const asWebSdkUtils = {
    trackEvent: function(data, scopeName = '__view__') {
        if (typeof window.alloy !== "function") {
            console.warn("WebSDK: 'alloy' function not found. Tracking aborted.");
            return;
        }

        let targetData = typeof data === 'object' ? data : {};

        return window.alloy("sendEvent", {
            "xdm": {
                "_experience": {
                    "decisioning": {
                        "propositions": [
                            {
                                "scope": scopeName
                            }
                        ]
                    }
                },
                "eventType": "decisioning.propositionDisplay"
            },
            "data": {
                "__adobe": {
                    "target": targetData
                }
            }
        });
    }
};

export default asWebSdkUtils;