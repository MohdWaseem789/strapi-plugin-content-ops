import { useRef, useEffect } from "react";
import { jsx } from "react/jsx-runtime";
import { Database } from "@strapi/icons";
const __variableDynamicImportRuntimeHelper = (glob, path, segs) => {
  const v = glob[path];
  if (v) {
    return typeof v === "function" ? v() : Promise.resolve(v);
  }
  return new Promise((_, reject) => {
    (typeof queueMicrotask === "function" ? queueMicrotask : setTimeout)(
      reject.bind(
        null,
        new Error(
          "Unknown variable dynamic import: " + path + (path.split("/").length !== segs ? ". Note that variables only represent file names one level deep." : "")
        )
      )
    );
  });
};
const PLUGIN_ID = "content-ops";
const Initializer = ({ setPlugin }) => {
  const ref = useRef(false);
  useEffect(() => {
    if (!ref.current) {
      setPlugin(PLUGIN_ID);
      ref.current = true;
    }
  }, [setPlugin]);
  return null;
};
const PluginIcon = () => /* @__PURE__ */ jsx(Database, {});
const pluginPermissions = {
  access: [{ action: "plugin::content-ops.access", subject: null }]
};
const index = {
  register(app) {
    app.addMenuLink({
      to: `plugins/${PLUGIN_ID}`,
      icon: PluginIcon,
      intlLabel: {
        id: `${PLUGIN_ID}.plugin.name`,
        defaultMessage: "ContentOps"
      },
      Component: () => import("./App-CHzlsWu0.mjs"),
      permissions: pluginPermissions.access
    });
    app.registerPlugin({
      id: PLUGIN_ID,
      initializer: Initializer,
      isReady: true,
      name: PLUGIN_ID
    });
  },
  async registerTrads({ locales }) {
    return Promise.all(
      locales.map(async (locale) => {
        try {
          const { default: data } = await __variableDynamicImportRuntimeHelper(/* @__PURE__ */ Object.assign({ "./translations/en.json": () => import("./en-wmq4VVGb.mjs") }), `./translations/${locale}.json`, 3);
          return { data, locale };
        } catch {
          return { data: {}, locale };
        }
      })
    );
  }
};
export {
  PLUGIN_ID as P,
  index as i,
  pluginPermissions as p
};
