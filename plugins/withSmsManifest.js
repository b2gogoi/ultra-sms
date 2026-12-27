const { withAndroidManifest } = require("@expo/config-plugins");

const ANDROID = "http://schemas.android.com/apk/res/android";
const attr = (name) => `{ ${ANDROID} }${name}`;

function ensureIntentFilter(component, actions, categories = [], data = []) {
  component["intent-filter"] = component["intent-filter"] || [];
  component["intent-filter"].push({
    action: actions.map((name) => ({ $: { [attr("name")]: name } })),
    category: categories.map((name) => ({ $: { [attr("name")]: name } })),
    data: data.map((entry) => ({ $: entry })),
  });
}

function withSmsManifest(config) {
  return withAndroidManifest(config, (mod) => {
    const manifest = mod.modResults.manifest;
    const app = manifest.application?.[0];
    if (!app) throw new Error("Ultra SMS: Android application node was not found");

    manifest["uses-feature"] = manifest["uses-feature"] || [];
    if (!manifest["uses-feature"].some((item) => item.$?.[attr("name")] === "android.hardware.telephony")) {
      manifest["uses-feature"].push({
        $: { [attr("name")]: "android.hardware.telephony", [attr("required")]: "false" },
      });
    }

    app.receiver = app.receiver || [];
    app.service = app.service || [];

    const addReceiver = (name, permission, action, mimeType) => {
      if (app.receiver.some((item) => item.$?.[attr("name")] === name)) return;
      const receiver = {
        $: {
          [attr("name")]: name,
          [attr("exported")]: "true",
          [attr("permission")]: permission,
        },
      };
      const data = mimeType ? [{ [attr("mimeType")]: mimeType }] : [];
      ensureIntentFilter(receiver, [action], [], data);
      app.receiver.push(receiver);
    };

    addReceiver(
      "expo.modules.ultrasms.SmsDeliverReceiver",
      "android.permission.BROADCAST_SMS",
      "android.provider.Telephony.SMS_DELIVER"
    );
    addReceiver(
      "expo.modules.ultrasms.MmsDeliverReceiver",
      "android.permission.BROADCAST_WAP_PUSH",
      "android.provider.Telephony.WAP_PUSH_DELIVER",
      "application/vnd.wap.mms-message"
    );

    if (!app.service.some((item) => item.$?.[attr("name")] === "expo.modules.ultrasms.RespondViaMessageService")) {
      const service = {
        $: {
          [attr("name")]: "expo.modules.ultrasms.RespondViaMessageService",
          [attr("exported")]: "true",
          [attr("permission")]: "android.permission.SEND_RESPOND_VIA_MESSAGE",
        },
      };
      ensureIntentFilter(
        service,
        ["android.intent.action.RESPOND_VIA_MESSAGE"],
        [],
        [
          { [attr("scheme")]: "sms" },
          { [attr("scheme")]: "smsto" },
          { [attr("scheme")]: "mms" },
          { [attr("scheme")]: "mmsto" },
        ]
      );
      app.service.push(service);
    }

    const mainActivity = app.activity?.find((item) =>
      (item.$?.[attr("name")] || "").endsWith(".MainActivity")
    );
    if (mainActivity) {
      mainActivity["intent-filter"] = mainActivity["intent-filter"] || [];
      const hasSendTo = mainActivity["intent-filter"].some((filter) =>
        filter.action?.some((action) => action.$?.[attr("name")] === "android.intent.action.SENDTO")
      );
      if (!hasSendTo) {
        ensureIntentFilter(
          mainActivity,
          ["android.intent.action.SENDTO"],
          ["android.intent.category.DEFAULT"],
          [
            { [attr("scheme")]: "sms" },
            { [attr("scheme")]: "smsto" },
            { [attr("scheme")]: "mms" },
            { [attr("scheme")]: "mmsto" },
          ]
        );
      }
    }

    return mod;
  });
}

module.exports = withSmsManifest;
