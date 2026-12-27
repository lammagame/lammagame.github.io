(() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __require = /* @__PURE__ */ ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, {
    get: (a, b) => (typeof require !== "undefined" ? require : a)[b]
  }) : x)(function(x) {
    if (typeof require !== "undefined") return require.apply(this, arguments);
    throw Error('Dynamic require of "' + x + '" is not supported');
  });
  var __esm = (fn, res) => function __init() {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };

  // ../mnt/lamma-site/lamma-app/node_modules/@capacitor/core/dist/index.js
  var ExceptionCode, CapacitorException, getPlatformId, createCapacitor, initCapacitorGlobal, Capacitor, registerPlugin, WebPlugin, encode, decode, CapacitorCookiesPluginWeb, CapacitorCookies, readBlobAsBase64, normalizeHttpHeaders, buildUrlParams, buildRequestInit, CapacitorHttpPluginWeb, CapacitorHttp, SystemBarsStyle, SystemBarType, SystemBarsPluginWeb, SystemBars;
  var init_dist = __esm({
    "../mnt/lamma-site/lamma-app/node_modules/@capacitor/core/dist/index.js"() {
      (function(ExceptionCode2) {
        ExceptionCode2["Unimplemented"] = "UNIMPLEMENTED";
        ExceptionCode2["Unavailable"] = "UNAVAILABLE";
      })(ExceptionCode || (ExceptionCode = {}));
      CapacitorException = class extends Error {
        constructor(message, code, data) {
          super(message);
          this.message = message;
          this.code = code;
          this.data = data;
        }
      };
      getPlatformId = (win) => {
        var _a, _b;
        if (win === null || win === void 0 ? void 0 : win.androidBridge) {
          return "android";
        } else if ((_b = (_a = win === null || win === void 0 ? void 0 : win.webkit) === null || _a === void 0 ? void 0 : _a.messageHandlers) === null || _b === void 0 ? void 0 : _b.bridge) {
          return "ios";
        } else {
          return "web";
        }
      };
      createCapacitor = (win) => {
        const capCustomPlatform = win.CapacitorCustomPlatform || null;
        const cap = win.Capacitor || {};
        const Plugins = cap.Plugins = cap.Plugins || {};
        const getPlatform = () => {
          return capCustomPlatform !== null ? capCustomPlatform.name : getPlatformId(win);
        };
        const isNativePlatform = () => getPlatform() !== "web";
        const isPluginAvailable = (pluginName) => {
          const plugin = registeredPlugins.get(pluginName);
          if (plugin === null || plugin === void 0 ? void 0 : plugin.platforms.has(getPlatform())) {
            return true;
          }
          if (getPluginHeader(pluginName)) {
            return true;
          }
          return false;
        };
        const getPluginHeader = (pluginName) => {
          var _a;
          return (_a = cap.PluginHeaders) === null || _a === void 0 ? void 0 : _a.find((h) => h.name === pluginName);
        };
        const handleError = (err) => win.console.error(err);
        const registeredPlugins = /* @__PURE__ */ new Map();
        const registerPlugin2 = (pluginName, jsImplementations = {}) => {
          const registeredPlugin = registeredPlugins.get(pluginName);
          if (registeredPlugin) {
            console.warn(`Capacitor plugin "${pluginName}" already registered. Cannot register plugins twice.`);
            return registeredPlugin.proxy;
          }
          const platform2 = getPlatform();
          const pluginHeader = getPluginHeader(pluginName);
          let jsImplementation;
          const loadPluginImplementation = async () => {
            if (!jsImplementation && platform2 in jsImplementations) {
              jsImplementation = typeof jsImplementations[platform2] === "function" ? jsImplementation = await jsImplementations[platform2]() : jsImplementation = jsImplementations[platform2];
            } else if (capCustomPlatform !== null && !jsImplementation && "web" in jsImplementations) {
              jsImplementation = typeof jsImplementations["web"] === "function" ? jsImplementation = await jsImplementations["web"]() : jsImplementation = jsImplementations["web"];
            }
            return jsImplementation;
          };
          const createPluginMethod = (impl, prop) => {
            var _a, _b;
            if (pluginHeader) {
              const methodHeader = pluginHeader === null || pluginHeader === void 0 ? void 0 : pluginHeader.methods.find((m) => prop === m.name);
              if (methodHeader) {
                if (methodHeader.rtype === "promise") {
                  return (options) => cap.nativePromise(pluginName, prop.toString(), options);
                } else {
                  return (options, callback) => cap.nativeCallback(pluginName, prop.toString(), options, callback);
                }
              } else if (impl) {
                return (_a = impl[prop]) === null || _a === void 0 ? void 0 : _a.bind(impl);
              }
            } else if (impl) {
              return (_b = impl[prop]) === null || _b === void 0 ? void 0 : _b.bind(impl);
            } else {
              throw new CapacitorException(`"${pluginName}" plugin is not implemented on ${platform2}`, ExceptionCode.Unimplemented);
            }
          };
          const createPluginMethodWrapper = (prop) => {
            let remove;
            const wrapper = (...args) => {
              const p = loadPluginImplementation().then((impl) => {
                const fn = createPluginMethod(impl, prop);
                if (fn) {
                  const p2 = fn(...args);
                  remove = p2 === null || p2 === void 0 ? void 0 : p2.remove;
                  return p2;
                } else {
                  throw new CapacitorException(`"${pluginName}.${prop}()" is not implemented on ${platform2}`, ExceptionCode.Unimplemented);
                }
              });
              if (prop === "addListener") {
                p.remove = async () => remove();
              }
              return p;
            };
            wrapper.toString = () => `${prop.toString()}() { [capacitor code] }`;
            Object.defineProperty(wrapper, "name", {
              value: prop,
              writable: false,
              configurable: false
            });
            return wrapper;
          };
          const addListener = createPluginMethodWrapper("addListener");
          const removeListener = createPluginMethodWrapper("removeListener");
          const addListenerNative = (eventName, callback) => {
            const call = addListener({ eventName }, callback);
            const remove = async () => {
              const callbackId = await call;
              removeListener({
                eventName,
                callbackId
              }, callback);
            };
            const p = new Promise((resolve) => call.then(() => resolve({ remove })));
            p.remove = async () => {
              console.warn(`Using addListener() without 'await' is deprecated.`);
              await remove();
            };
            return p;
          };
          const proxy = new Proxy({}, {
            get(_, prop) {
              switch (prop) {
                // https://github.com/facebook/react/issues/20030
                case "$$typeof":
                  return void 0;
                case "toJSON":
                  return () => ({});
                case "addListener":
                  return pluginHeader ? addListenerNative : addListener;
                case "removeListener":
                  return removeListener;
                default:
                  return createPluginMethodWrapper(prop);
              }
            }
          });
          Plugins[pluginName] = proxy;
          registeredPlugins.set(pluginName, {
            name: pluginName,
            proxy,
            platforms: /* @__PURE__ */ new Set([...Object.keys(jsImplementations), ...pluginHeader ? [platform2] : []])
          });
          return proxy;
        };
        if (!cap.convertFileSrc) {
          cap.convertFileSrc = (filePath) => filePath;
        }
        cap.getPlatform = getPlatform;
        cap.handleError = handleError;
        cap.isNativePlatform = isNativePlatform;
        cap.isPluginAvailable = isPluginAvailable;
        cap.registerPlugin = registerPlugin2;
        cap.Exception = CapacitorException;
        cap.DEBUG = !!cap.DEBUG;
        cap.isLoggingEnabled = !!cap.isLoggingEnabled;
        return cap;
      };
      initCapacitorGlobal = (win) => win.Capacitor = createCapacitor(win);
      Capacitor = /* @__PURE__ */ initCapacitorGlobal(typeof globalThis !== "undefined" ? globalThis : typeof self !== "undefined" ? self : typeof window !== "undefined" ? window : typeof global !== "undefined" ? global : {});
      registerPlugin = Capacitor.registerPlugin;
      WebPlugin = class {
        constructor() {
          this.listeners = {};
          this.retainedEventArguments = {};
          this.windowListeners = {};
        }
        addListener(eventName, listenerFunc) {
          let firstListener = false;
          const listeners = this.listeners[eventName];
          if (!listeners) {
            this.listeners[eventName] = [];
            firstListener = true;
          }
          this.listeners[eventName].push(listenerFunc);
          const windowListener = this.windowListeners[eventName];
          if (windowListener && !windowListener.registered) {
            this.addWindowListener(windowListener);
          }
          if (firstListener) {
            this.sendRetainedArgumentsForEvent(eventName);
          }
          const remove = async () => this.removeListener(eventName, listenerFunc);
          const p = Promise.resolve({ remove });
          return p;
        }
        async removeAllListeners() {
          this.listeners = {};
          for (const listener in this.windowListeners) {
            this.removeWindowListener(this.windowListeners[listener]);
          }
          this.windowListeners = {};
        }
        notifyListeners(eventName, data, retainUntilConsumed) {
          const listeners = this.listeners[eventName];
          if (!listeners) {
            if (retainUntilConsumed) {
              let args = this.retainedEventArguments[eventName];
              if (!args) {
                args = [];
              }
              args.push(data);
              this.retainedEventArguments[eventName] = args;
            }
            return;
          }
          listeners.forEach((listener) => listener(data));
        }
        hasListeners(eventName) {
          var _a;
          return !!((_a = this.listeners[eventName]) === null || _a === void 0 ? void 0 : _a.length);
        }
        registerWindowListener(windowEventName, pluginEventName) {
          this.windowListeners[pluginEventName] = {
            registered: false,
            windowEventName,
            pluginEventName,
            handler: (event) => {
              this.notifyListeners(pluginEventName, event);
            }
          };
        }
        unimplemented(msg = "not implemented") {
          return new Capacitor.Exception(msg, ExceptionCode.Unimplemented);
        }
        unavailable(msg = "not available") {
          return new Capacitor.Exception(msg, ExceptionCode.Unavailable);
        }
        async removeListener(eventName, listenerFunc) {
          const listeners = this.listeners[eventName];
          if (!listeners) {
            return;
          }
          const index = listeners.indexOf(listenerFunc);
          if (index !== -1) {
            this.listeners[eventName].splice(index, 1);
          }
          if (!this.listeners[eventName].length) {
            this.removeWindowListener(this.windowListeners[eventName]);
          }
        }
        addWindowListener(handle) {
          window.addEventListener(handle.windowEventName, handle.handler);
          handle.registered = true;
        }
        removeWindowListener(handle) {
          if (!handle) {
            return;
          }
          window.removeEventListener(handle.windowEventName, handle.handler);
          handle.registered = false;
        }
        sendRetainedArgumentsForEvent(eventName) {
          const args = this.retainedEventArguments[eventName];
          if (!args) {
            return;
          }
          delete this.retainedEventArguments[eventName];
          args.forEach((arg) => {
            this.notifyListeners(eventName, arg);
          });
        }
      };
      encode = (str) => encodeURIComponent(str).replace(/%(2[346B]|5E|60|7C)/g, decodeURIComponent).replace(/[()]/g, escape);
      decode = (str) => str.replace(/(%[\dA-F]{2})+/gi, decodeURIComponent);
      CapacitorCookiesPluginWeb = class extends WebPlugin {
        async getCookies() {
          const cookies = document.cookie;
          const cookieMap = {};
          cookies.split(";").forEach((cookie) => {
            if (cookie.length <= 0)
              return;
            let [key, value] = cookie.replace(/=/, "CAP_COOKIE").split("CAP_COOKIE");
            key = decode(key).trim();
            value = decode(value).trim();
            cookieMap[key] = value;
          });
          return cookieMap;
        }
        async setCookie(options) {
          try {
            const encodedKey = encode(options.key);
            const encodedValue = encode(options.value);
            const expires = options.expires ? `; expires=${options.expires.replace("expires=", "")}` : "";
            const path = (options.path || "/").replace("path=", "");
            const domain = options.url != null && options.url.length > 0 ? `domain=${options.url}` : "";
            document.cookie = `${encodedKey}=${encodedValue || ""}${expires}; path=${path}; ${domain};`;
          } catch (error) {
            return Promise.reject(error);
          }
        }
        async deleteCookie(options) {
          try {
            document.cookie = `${options.key}=; Max-Age=0`;
          } catch (error) {
            return Promise.reject(error);
          }
        }
        async clearCookies() {
          try {
            const cookies = document.cookie.split(";") || [];
            for (const cookie of cookies) {
              document.cookie = cookie.replace(/^ +/, "").replace(/=.*/, `=;expires=${(/* @__PURE__ */ new Date()).toUTCString()};path=/`);
            }
          } catch (error) {
            return Promise.reject(error);
          }
        }
        async clearAllCookies() {
          try {
            await this.clearCookies();
          } catch (error) {
            return Promise.reject(error);
          }
        }
      };
      CapacitorCookies = registerPlugin("CapacitorCookies", {
        web: () => new CapacitorCookiesPluginWeb()
      });
      readBlobAsBase64 = async (blob) => new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const base64String = reader.result;
          resolve(base64String.indexOf(",") >= 0 ? base64String.split(",")[1] : base64String);
        };
        reader.onerror = (error) => reject(error);
        reader.readAsDataURL(blob);
      });
      normalizeHttpHeaders = (headers = {}) => {
        const originalKeys = Object.keys(headers);
        const loweredKeys = Object.keys(headers).map((k) => k.toLocaleLowerCase());
        const normalized = loweredKeys.reduce((acc, key, index) => {
          acc[key] = headers[originalKeys[index]];
          return acc;
        }, {});
        return normalized;
      };
      buildUrlParams = (params, shouldEncode = true) => {
        if (!params)
          return null;
        const output = Object.entries(params).reduce((accumulator, entry) => {
          const [key, value] = entry;
          let encodedValue;
          let item;
          if (Array.isArray(value)) {
            item = "";
            value.forEach((str) => {
              encodedValue = shouldEncode ? encodeURIComponent(str) : str;
              item += `${key}=${encodedValue}&`;
            });
            item.slice(0, -1);
          } else {
            encodedValue = shouldEncode ? encodeURIComponent(value) : value;
            item = `${key}=${encodedValue}`;
          }
          return `${accumulator}&${item}`;
        }, "");
        return output.substr(1);
      };
      buildRequestInit = (options, extra = {}) => {
        const output = Object.assign({ method: options.method || "GET", headers: options.headers }, extra);
        const headers = normalizeHttpHeaders(options.headers);
        const type = headers["content-type"] || "";
        if (typeof options.data === "string") {
          output.body = options.data;
        } else if (type.includes("application/x-www-form-urlencoded")) {
          const params = new URLSearchParams();
          for (const [key, value] of Object.entries(options.data || {})) {
            params.set(key, value);
          }
          output.body = params.toString();
        } else if (type.includes("multipart/form-data") || options.data instanceof FormData) {
          const form = new FormData();
          if (options.data instanceof FormData) {
            options.data.forEach((value, key) => {
              form.append(key, value);
            });
          } else {
            for (const key of Object.keys(options.data)) {
              form.append(key, options.data[key]);
            }
          }
          output.body = form;
          const headers2 = new Headers(output.headers);
          headers2.delete("content-type");
          output.headers = headers2;
        } else if (type.includes("application/json") || typeof options.data === "object") {
          output.body = JSON.stringify(options.data);
        }
        return output;
      };
      CapacitorHttpPluginWeb = class extends WebPlugin {
        /**
         * Perform an Http request given a set of options
         * @param options Options to build the HTTP request
         */
        async request(options) {
          const requestInit = buildRequestInit(options, options.webFetchExtra);
          const urlParams = buildUrlParams(options.params, options.shouldEncodeUrlParams);
          const url = urlParams ? `${options.url}?${urlParams}` : options.url;
          const response = await fetch(url, requestInit);
          const contentType = response.headers.get("content-type") || "";
          let { responseType = "text" } = response.ok ? options : {};
          if (contentType.includes("application/json")) {
            responseType = "json";
          }
          let data;
          let blob;
          switch (responseType) {
            case "arraybuffer":
            case "blob":
              blob = await response.blob();
              data = await readBlobAsBase64(blob);
              break;
            case "json":
              data = await response.json();
              break;
            case "document":
            case "text":
            default:
              data = await response.text();
          }
          const headers = {};
          response.headers.forEach((value, key) => {
            headers[key] = value;
          });
          return {
            data,
            headers,
            status: response.status,
            url: response.url
          };
        }
        /**
         * Perform an Http GET request given a set of options
         * @param options Options to build the HTTP request
         */
        async get(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "GET" }));
        }
        /**
         * Perform an Http POST request given a set of options
         * @param options Options to build the HTTP request
         */
        async post(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "POST" }));
        }
        /**
         * Perform an Http PUT request given a set of options
         * @param options Options to build the HTTP request
         */
        async put(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "PUT" }));
        }
        /**
         * Perform an Http PATCH request given a set of options
         * @param options Options to build the HTTP request
         */
        async patch(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "PATCH" }));
        }
        /**
         * Perform an Http DELETE request given a set of options
         * @param options Options to build the HTTP request
         */
        async delete(options) {
          return this.request(Object.assign(Object.assign({}, options), { method: "DELETE" }));
        }
      };
      CapacitorHttp = registerPlugin("CapacitorHttp", {
        web: () => new CapacitorHttpPluginWeb()
      });
      (function(SystemBarsStyle2) {
        SystemBarsStyle2["Dark"] = "DARK";
        SystemBarsStyle2["Light"] = "LIGHT";
        SystemBarsStyle2["Default"] = "DEFAULT";
      })(SystemBarsStyle || (SystemBarsStyle = {}));
      (function(SystemBarType2) {
        SystemBarType2["StatusBar"] = "StatusBar";
        SystemBarType2["NavigationBar"] = "NavigationBar";
      })(SystemBarType || (SystemBarType = {}));
      SystemBarsPluginWeb = class extends WebPlugin {
        async setStyle() {
          this.unavailable("not available for web");
        }
        async setAnimation() {
          this.unavailable("not available for web");
        }
        async show() {
          this.unavailable("not available for web");
        }
        async hide() {
          this.unavailable("not available for web");
        }
      };
      SystemBars = registerPlugin("SystemBars", {
        web: () => new SystemBarsPluginWeb()
      });
    }
  });

  // ../mnt/lamma-site/lamma-app/node_modules/@capacitor-firebase/analytics/dist/esm/definitions.js
  var ConsentType, ConsentStatus;
  var init_definitions = __esm({
    "../mnt/lamma-site/lamma-app/node_modules/@capacitor-firebase/analytics/dist/esm/definitions.js"() {
      (function(ConsentType2) {
        ConsentType2["AdPersonalization"] = "AD_PERSONALIZATION";
        ConsentType2["AdStorage"] = "AD_STORAGE";
        ConsentType2["AdUserData"] = "AD_USER_DATA";
        ConsentType2["AnalyticsStorage"] = "ANALYTICS_STORAGE";
        ConsentType2["FunctionalityStorage"] = "FUNCTIONALITY_STORAGE";
        ConsentType2["PersonalizationStorage"] = "PERSONALIZATION_STORAGE";
      })(ConsentType || (ConsentType = {}));
      (function(ConsentStatus2) {
        ConsentStatus2["Granted"] = "GRANTED";
        ConsentStatus2["Denied"] = "DENIED";
      })(ConsentStatus || (ConsentStatus = {}));
    }
  });

  // ../mnt/lamma-site/lamma-app/node_modules/@capacitor-firebase/analytics/dist/esm/web.js
  var web_exports = {};
  __export(web_exports, {
    FirebaseAnalyticsWeb: () => FirebaseAnalyticsWeb
  });
  var import_analytics, FirebaseAnalyticsWeb;
  var init_web = __esm({
    "../mnt/lamma-site/lamma-app/node_modules/@capacitor-firebase/analytics/dist/esm/web.js"() {
      init_dist();
      import_analytics = __require("firebase/analytics");
      init_definitions();
      FirebaseAnalyticsWeb = class extends WebPlugin {
        async getAppInstanceId() {
          throw this.unimplemented("Not implemented on web.");
        }
        async setConsent(options) {
          const status = options.status === ConsentStatus.Granted ? "granted" : "denied";
          const consentSettings = {};
          switch (options.type) {
            case ConsentType.AdPersonalization:
              consentSettings.ad_personalization = status;
              break;
            case ConsentType.AdStorage:
              consentSettings.ad_storage = status;
              break;
            case ConsentType.AdUserData:
              consentSettings.ad_user_data = status;
              break;
            case ConsentType.AnalyticsStorage:
              consentSettings.analytics_storage = status;
              break;
            case ConsentType.FunctionalityStorage:
              consentSettings.functionality_storage = status;
              break;
            case ConsentType.PersonalizationStorage:
              consentSettings.personalization_storage = status;
              break;
          }
          (0, import_analytics.setConsent)(consentSettings);
        }
        async setUserId(options) {
          const analytics = (0, import_analytics.getAnalytics)();
          (0, import_analytics.setUserId)(analytics, options.userId);
        }
        async setUserProperty(options) {
          const analytics = (0, import_analytics.getAnalytics)();
          (0, import_analytics.setUserProperties)(analytics, {
            [options.key]: options.value
          });
        }
        async setCurrentScreen(options) {
          const analytics = (0, import_analytics.getAnalytics)();
          (0, import_analytics.logEvent)(analytics, "screen_view", {
            firebase_screen: options.screenName || void 0,
            firebase_screen_class: options.screenClassOverride || void 0
          });
        }
        async logEvent(options) {
          const analytics = (0, import_analytics.getAnalytics)();
          (0, import_analytics.logEvent)(analytics, options.name, options.params);
        }
        async logTransaction(_options) {
          throw this.unimplemented("Not implemented on web.");
        }
        async setSessionTimeoutDuration(_options) {
          throw this.unimplemented("Not implemented on web.");
        }
        async setEnabled(_options) {
          const analytics = (0, import_analytics.getAnalytics)();
          (0, import_analytics.setAnalyticsCollectionEnabled)(analytics, _options.enabled);
        }
        async isEnabled() {
          const enabled = window["ga-disable-analyticsId"] === true;
          return {
            enabled
          };
        }
        async resetAnalyticsData() {
          throw this.unimplemented("Not implemented on web.");
        }
        async initiateOnDeviceConversionMeasurementWithEmailAddress(_options) {
          throw this.unimplemented("Not implemented on web.");
        }
        async initiateOnDeviceConversionMeasurementWithPhoneNumber(_options) {
          throw this.unimplemented("Not implemented on web.");
        }
        async initiateOnDeviceConversionMeasurementWithHashedEmailAddress(_options) {
          throw this.unimplemented("Not implemented on web.");
        }
        async initiateOnDeviceConversionMeasurementWithHashedPhoneNumber(_options) {
          throw this.unimplemented("Not implemented on web.");
        }
      };
    }
  });

  // ../mnt/lamma-site/lamma-app/node_modules/@capacitor-firebase/messaging/dist/esm/web.js
  var web_exports2 = {};
  __export(web_exports2, {
    FirebaseMessagingWeb: () => FirebaseMessagingWeb
  });
  var import_messaging, FirebaseMessagingWeb;
  var init_web2 = __esm({
    "../mnt/lamma-site/lamma-app/node_modules/@capacitor-firebase/messaging/dist/esm/web.js"() {
      init_dist();
      import_messaging = __require("firebase/messaging");
      FirebaseMessagingWeb = class _FirebaseMessagingWeb extends WebPlugin {
        constructor() {
          super();
          (0, import_messaging.isSupported)().then((supported) => {
            if (!supported) {
              return;
            }
            const messaging = (0, import_messaging.getMessaging)();
            (0, import_messaging.onMessage)(messaging, (payload) => this.handleNotificationReceived(payload));
          });
        }
        async checkPermissions() {
          const isSupported = await (0, import_messaging.isSupported)();
          if (!isSupported) {
            return {
              receive: "denied"
            };
          }
          const receive = this.convertNotificationPermissionToPermissionState(Notification.permission);
          return {
            receive
          };
        }
        async requestPermissions() {
          const isSupported = await (0, import_messaging.isSupported)();
          if (!isSupported) {
            return {
              receive: "denied"
            };
          }
          const notificationPermission = await Notification.requestPermission();
          const receive = this.convertNotificationPermissionToPermissionState(notificationPermission);
          return {
            receive
          };
        }
        async isSupported() {
          const isSupported = await (0, import_messaging.isSupported)();
          return {
            isSupported
          };
        }
        async getToken(options) {
          const messaging = (0, import_messaging.getMessaging)();
          const token = await (0, import_messaging.getToken)(messaging, {
            vapidKey: options.vapidKey,
            serviceWorkerRegistration: options.serviceWorkerRegistration
          });
          return {
            token
          };
        }
        async deleteToken() {
          const messaging = (0, import_messaging.getMessaging)();
          await (0, import_messaging.deleteToken)(messaging);
        }
        async getDeliveredNotifications() {
          this.throwUnimplementedError();
        }
        async removeDeliveredNotifications(_options) {
          this.throwUnimplementedError();
        }
        async removeAllDeliveredNotifications() {
          this.throwUnimplementedError();
        }
        async subscribeToTopic(_options) {
          this.throwUnimplementedError();
        }
        async unsubscribeFromTopic(_options) {
          this.throwUnimplementedError();
        }
        async createChannel(_options) {
          this.throwUnimplementedError();
        }
        async deleteChannel(_options) {
          this.throwUnimplementedError();
        }
        async listChannels() {
          this.throwUnimplementedError();
        }
        handleNotificationReceived(messagePayload) {
          const notification = this.createNotificationResult(messagePayload);
          const event = {
            notification
          };
          this.notifyListeners(_FirebaseMessagingWeb.notificationReceivedEvent, event);
        }
        createNotificationResult(messagePayload) {
          var _a, _b, _c;
          const notification = {
            body: (_a = messagePayload.notification) === null || _a === void 0 ? void 0 : _a.body,
            data: messagePayload.data,
            id: messagePayload.messageId,
            image: (_b = messagePayload.notification) === null || _b === void 0 ? void 0 : _b.image,
            title: (_c = messagePayload.notification) === null || _c === void 0 ? void 0 : _c.title
          };
          return notification;
        }
        convertNotificationPermissionToPermissionState(permission) {
          let state = "prompt";
          switch (permission) {
            case "granted":
              state = "granted";
              break;
            case "denied":
              state = "denied";
              break;
          }
          return state;
        }
        throwUnimplementedError() {
          throw this.unimplemented("Not implemented on web.");
        }
      };
      FirebaseMessagingWeb.notificationReceivedEvent = "notificationReceived";
    }
  });

  // ../mnt/lamma-site/lamma-app/node_modules/@capacitor/screen-orientation/dist/esm/web.js
  var web_exports3 = {};
  __export(web_exports3, {
    ScreenOrientationWeb: () => ScreenOrientationWeb
  });
  var ScreenOrientationWeb;
  var init_web3 = __esm({
    "../mnt/lamma-site/lamma-app/node_modules/@capacitor/screen-orientation/dist/esm/web.js"() {
      init_dist();
      ScreenOrientationWeb = class extends WebPlugin {
        constructor() {
          super();
          if (typeof screen !== "undefined" && typeof screen.orientation !== "undefined") {
            screen.orientation.addEventListener("change", () => {
              const type = screen.orientation.type;
              this.notifyListeners("screenOrientationChange", { type });
            });
          }
        }
        async orientation() {
          if (typeof screen === "undefined" || !screen.orientation) {
            throw this.unavailable("ScreenOrientation API not available in this browser");
          }
          return { type: screen.orientation.type };
        }
        async lock(options) {
          if (typeof screen === "undefined" || !screen.orientation || !screen.orientation.lock) {
            throw this.unavailable("ScreenOrientation API not available in this browser");
          }
          try {
            await screen.orientation.lock(options.orientation);
          } catch (_a) {
            throw this.unavailable("ScreenOrientation API not available in this browser");
          }
        }
        async unlock() {
          if (typeof screen === "undefined" || !screen.orientation || !screen.orientation.unlock) {
            throw this.unavailable("ScreenOrientation API not available in this browser");
          }
          try {
            screen.orientation.unlock();
          } catch (_a) {
            throw this.unavailable("ScreenOrientation API not available in this browser");
          }
        }
      };
    }
  });

  // ../mnt/lamma-site/lamma-app/node_modules/@capacitor/splash-screen/dist/esm/web.js
  var web_exports4 = {};
  __export(web_exports4, {
    SplashScreenWeb: () => SplashScreenWeb
  });
  var SplashScreenWeb;
  var init_web4 = __esm({
    "../mnt/lamma-site/lamma-app/node_modules/@capacitor/splash-screen/dist/esm/web.js"() {
      init_dist();
      SplashScreenWeb = class extends WebPlugin {
        async show(_options) {
          return void 0;
        }
        async hide(_options) {
          return void 0;
        }
      };
    }
  });

  // ../mnt/lamma-site/lamma-app/node_modules/@capacitor-community/keep-awake/dist/esm/web.js
  var web_exports5 = {};
  __export(web_exports5, {
    KeepAwakeWeb: () => KeepAwakeWeb
  });
  var KeepAwakeWeb;
  var init_web5 = __esm({
    "../mnt/lamma-site/lamma-app/node_modules/@capacitor-community/keep-awake/dist/esm/web.js"() {
      init_dist();
      KeepAwakeWeb = class extends WebPlugin {
        constructor() {
          super(...arguments);
          this.wakeLock = null;
          this._isSupported = typeof navigator !== "undefined" && "wakeLock" in navigator;
          this.handleVisibilityChange = () => {
            if (document.visibilityState === "visible")
              this.keepAwake();
          };
        }
        async keepAwake() {
          if (!this._isSupported) {
            this.throwUnsupportedError();
          }
          if (this.wakeLock) {
            await this.allowSleep();
          }
          this.wakeLock = await navigator.wakeLock.request("screen");
          document.addEventListener("visibilitychange", this.handleVisibilityChange);
          document.addEventListener("fullscreenchange", this.handleVisibilityChange);
        }
        async allowSleep() {
          var _a;
          if (!this._isSupported) {
            this.throwUnsupportedError();
          }
          (_a = this.wakeLock) === null || _a === void 0 ? void 0 : _a.release();
          this.wakeLock = null;
          document.removeEventListener("visibilitychange", this.handleVisibilityChange);
          document.removeEventListener("fullscreenchange", this.handleVisibilityChange);
        }
        async isSupported() {
          const result = {
            isSupported: this._isSupported
          };
          return result;
        }
        async isKeptAwake() {
          if (!this._isSupported) {
            this.throwUnsupportedError();
          }
          const result = {
            isKeptAwake: !!this.wakeLock
          };
          return result;
        }
        throwUnsupportedError() {
          throw this.unavailable("Screen Wake Lock API not available in this browser.");
        }
      };
    }
  });

  // ../mnt/lamma-site/lamma-app/node_modules/@capacitor-community/admob/dist/esm/consent/consent-status.enum.js
  var AdmobConsentStatus;
  var init_consent_status_enum = __esm({
    "../mnt/lamma-site/lamma-app/node_modules/@capacitor-community/admob/dist/esm/consent/consent-status.enum.js"() {
      (function(AdmobConsentStatus2) {
        AdmobConsentStatus2["NOT_REQUIRED"] = "NOT_REQUIRED";
        AdmobConsentStatus2["OBTAINED"] = "OBTAINED";
        AdmobConsentStatus2["REQUIRED"] = "REQUIRED";
        AdmobConsentStatus2["UNKNOWN"] = "UNKNOWN";
      })(AdmobConsentStatus || (AdmobConsentStatus = {}));
    }
  });

  // ../mnt/lamma-site/lamma-app/node_modules/@capacitor-community/admob/dist/esm/consent/privacy-options-requirement-status.enum.js
  var PrivacyOptionsRequirementStatus;
  var init_privacy_options_requirement_status_enum = __esm({
    "../mnt/lamma-site/lamma-app/node_modules/@capacitor-community/admob/dist/esm/consent/privacy-options-requirement-status.enum.js"() {
      (function(PrivacyOptionsRequirementStatus2) {
        PrivacyOptionsRequirementStatus2["NOT_REQUIRED"] = "NOT_REQUIRED";
        PrivacyOptionsRequirementStatus2["REQUIRED"] = "REQUIRED";
        PrivacyOptionsRequirementStatus2["UNKNOWN"] = "UNKNOWN";
      })(PrivacyOptionsRequirementStatus || (PrivacyOptionsRequirementStatus = {}));
    }
  });

  // ../mnt/lamma-site/lamma-app/node_modules/@capacitor-community/admob/dist/esm/web.js
  var web_exports6 = {};
  __export(web_exports6, {
    AdMobWeb: () => AdMobWeb
  });
  var AdMobWeb;
  var init_web6 = __esm({
    "../mnt/lamma-site/lamma-app/node_modules/@capacitor-community/admob/dist/esm/web.js"() {
      init_dist();
      init_consent_status_enum();
      init_privacy_options_requirement_status_enum();
      AdMobWeb = class extends WebPlugin {
        async initialize() {
          console.log("initialize");
        }
        async requestTrackingAuthorization() {
          console.log("requestTrackingAuthorization");
        }
        async trackingAuthorizationStatus() {
          return {
            status: "authorized"
          };
        }
        async requestConsentInfo(options) {
          console.log("requestConsentInfo", options);
          return {
            status: AdmobConsentStatus.REQUIRED,
            isConsentFormAvailable: true,
            canRequestAds: true,
            privacyOptionsRequirementStatus: PrivacyOptionsRequirementStatus.REQUIRED
          };
        }
        async showPrivacyOptionsForm() {
          console.log("showPrivacyOptionsForm");
        }
        async showConsentForm() {
          console.log("showConsentForm");
          return {
            status: AdmobConsentStatus.REQUIRED,
            canRequestAds: true,
            privacyOptionsRequirementStatus: PrivacyOptionsRequirementStatus.REQUIRED
          };
        }
        async resetConsentInfo() {
          console.log("resetConsentInfo");
        }
        async setApplicationMuted(options) {
          console.log("setApplicationMuted", options);
        }
        async setApplicationVolume(options) {
          console.log("setApplicationVolume", options);
        }
        async showBanner(options) {
          console.log("showBanner", options);
        }
        async hideBanner() {
          console.log("hideBanner");
        }
        async resumeBanner() {
          console.log("resumeBanner");
        }
        async removeBanner() {
          console.log("removeBanner");
        }
        async startNativeAdFeed() {
          throw new Error("Native ads are only available on iOS and Android");
        }
        async destroyNativeAdFeed(options) {
          console.log("destroyNativeAdFeed", options);
        }
        async loadNativeAd() {
          throw new Error("Native ads are only available on iOS and Android");
        }
        async updateNativeAdPlacements(options) {
          console.log("updateNativeAdPlacements", options);
        }
        async removeNativeAd(options) {
          console.log("removeNativeAd", options);
        }
        async prepareInterstitial(options) {
          console.log("prepareInterstitial", options);
          return {
            adUnitId: options.adId
          };
        }
        async showInterstitial(options) {
          console.log("showInterstitial", options);
        }
        async prepareRewardVideoAd(options) {
          console.log("prepareRewardVideoAd", options);
          return {
            adUnitId: options.adId
          };
        }
        async showRewardVideoAd(options) {
          console.log("showRewardVideoAd", options);
          return {
            type: "",
            amount: 0
          };
        }
        async prepareRewardInterstitialAd(options) {
          console.log("prepareRewardInterstitialAd", options);
          return {
            adUnitId: options.adId
          };
        }
        async showRewardInterstitialAd(options) {
          console.log("showRewardInterstitialAd", options);
          return {
            type: "",
            amount: 0
          };
        }
        async loadAppOpen(options) {
          console.log("loadAppOpen", options);
          return {
            adUnitId: options.adId
          };
        }
        async showAppOpen(options) {
          console.log("showAppOpen", options);
        }
        async isAppOpenLoaded() {
          return { value: false };
        }
        addListener(eventName, listenerFunc) {
          console.log("addListener", eventName);
          return Promise.resolve({ remove: () => Promise.resolve() });
        }
      };
    }
  });

  // ../mnt/lamma-site/lamma-app/node_modules/@capacitor/app/dist/esm/web.js
  var web_exports7 = {};
  __export(web_exports7, {
    AppWeb: () => AppWeb
  });
  var AppWeb;
  var init_web7 = __esm({
    "../mnt/lamma-site/lamma-app/node_modules/@capacitor/app/dist/esm/web.js"() {
      init_dist();
      AppWeb = class extends WebPlugin {
        constructor() {
          super();
          this.handleVisibilityChange = () => {
            const data = {
              isActive: document.hidden !== true
            };
            this.notifyListeners("appStateChange", data);
            if (document.hidden) {
              this.notifyListeners("pause", null);
            } else {
              this.notifyListeners("resume", null);
            }
          };
          document.addEventListener("visibilitychange", this.handleVisibilityChange, false);
        }
        exitApp() {
          throw this.unimplemented("Not implemented on web.");
        }
        async getInfo() {
          throw this.unimplemented("Not implemented on web.");
        }
        async getLaunchUrl() {
          return { url: "" };
        }
        async getState() {
          return { isActive: document.hidden !== true };
        }
        async minimizeApp() {
          throw this.unimplemented("Not implemented on web.");
        }
        async toggleBackButtonHandler() {
          throw this.unimplemented("Not implemented on web.");
        }
        async getAppLanguage() {
          return {
            value: navigator.language.split("-")[0].toLowerCase()
          };
        }
      };
    }
  });

  // ../mnt/lamma-site/lamma-app/node_modules/@revenuecat/purchases-typescript-internal-esm/dist/generated/error-codes.js
  var PURCHASES_ERROR_CODE;
  var init_error_codes = __esm({
    "../mnt/lamma-site/lamma-app/node_modules/@revenuecat/purchases-typescript-internal-esm/dist/generated/error-codes.js"() {
      (function(PURCHASES_ERROR_CODE2) {
        PURCHASES_ERROR_CODE2["UNKNOWN_ERROR"] = "0";
        PURCHASES_ERROR_CODE2["PURCHASE_CANCELLED_ERROR"] = "1";
        PURCHASES_ERROR_CODE2["STORE_PROBLEM_ERROR"] = "2";
        PURCHASES_ERROR_CODE2["PURCHASE_NOT_ALLOWED_ERROR"] = "3";
        PURCHASES_ERROR_CODE2["PURCHASE_INVALID_ERROR"] = "4";
        PURCHASES_ERROR_CODE2["PRODUCT_NOT_AVAILABLE_FOR_PURCHASE_ERROR"] = "5";
        PURCHASES_ERROR_CODE2["PRODUCT_ALREADY_PURCHASED_ERROR"] = "6";
        PURCHASES_ERROR_CODE2["RECEIPT_ALREADY_IN_USE_ERROR"] = "7";
        PURCHASES_ERROR_CODE2["INVALID_RECEIPT_ERROR"] = "8";
        PURCHASES_ERROR_CODE2["MISSING_RECEIPT_FILE_ERROR"] = "9";
        PURCHASES_ERROR_CODE2["NETWORK_ERROR"] = "10";
        PURCHASES_ERROR_CODE2["INVALID_CREDENTIALS_ERROR"] = "11";
        PURCHASES_ERROR_CODE2["UNEXPECTED_BACKEND_RESPONSE_ERROR"] = "12";
        PURCHASES_ERROR_CODE2["RECEIPT_IN_USE_BY_OTHER_SUBSCRIBER_ERROR"] = "13";
        PURCHASES_ERROR_CODE2["INVALID_APP_USER_ID_ERROR"] = "14";
        PURCHASES_ERROR_CODE2["OPERATION_ALREADY_IN_PROGRESS_ERROR"] = "15";
        PURCHASES_ERROR_CODE2["UNKNOWN_BACKEND_ERROR"] = "16";
        PURCHASES_ERROR_CODE2["INVALID_APPLE_SUBSCRIPTION_KEY_ERROR"] = "17";
        PURCHASES_ERROR_CODE2["INELIGIBLE_ERROR"] = "18";
        PURCHASES_ERROR_CODE2["INSUFFICIENT_PERMISSIONS_ERROR"] = "19";
        PURCHASES_ERROR_CODE2["PAYMENT_PENDING_ERROR"] = "20";
        PURCHASES_ERROR_CODE2["INVALID_SUBSCRIBER_ATTRIBUTES_ERROR"] = "21";
        PURCHASES_ERROR_CODE2["LOG_OUT_ANONYMOUS_USER_ERROR"] = "22";
        PURCHASES_ERROR_CODE2["CONFIGURATION_ERROR"] = "23";
        PURCHASES_ERROR_CODE2["UNSUPPORTED_ERROR"] = "24";
        PURCHASES_ERROR_CODE2["EMPTY_SUBSCRIBER_ATTRIBUTES_ERROR"] = "25";
        PURCHASES_ERROR_CODE2["PRODUCT_DISCOUNT_MISSING_IDENTIFIER_ERROR"] = "26";
        PURCHASES_ERROR_CODE2["PRODUCT_DISCOUNT_MISSING_SUBSCRIPTION_GROUP_IDENTIFIER_ERROR"] = "28";
        PURCHASES_ERROR_CODE2["CUSTOMER_INFO_ERROR"] = "29";
        PURCHASES_ERROR_CODE2["SYSTEM_INFO_ERROR"] = "30";
        PURCHASES_ERROR_CODE2["BEGIN_REFUND_REQUEST_ERROR"] = "31";
        PURCHASES_ERROR_CODE2["PRODUCT_REQUEST_TIMED_OUT_ERROR"] = "32";
        PURCHASES_ERROR_CODE2["API_ENDPOINT_BLOCKED"] = "33";
        PURCHASES_ERROR_CODE2["INVALID_PROMOTIONAL_OFFER_ERROR"] = "34";
        PURCHASES_ERROR_CODE2["OFFLINE_CONNECTION_ERROR"] = "35";
        PURCHASES_ERROR_CODE2["FEATURE_NOT_AVAILABLE_IN_CUSTOM_ENTITLEMENTS_COMPUTATION_MODE"] = "36";
        PURCHASES_ERROR_CODE2["SIGNATURE_VERIFICATION_ERROR"] = "37";
        PURCHASES_ERROR_CODE2["FEATURE_NOT_SUPPORTED_WITH_STORE_KIT_1"] = "38";
        PURCHASES_ERROR_CODE2["INVALID_WEB_PURCHASE_TOKEN"] = "39";
        PURCHASES_ERROR_CODE2["PURCHASE_BELONGS_TO_OTHER_USER"] = "40";
        PURCHASES_ERROR_CODE2["EXPIRED_WEB_PURCHASE_TOKEN"] = "41";
        PURCHASES_ERROR_CODE2["TEST_STORE_SIMULATED_PURCHASE_ERROR"] = "42";
      })(PURCHASES_ERROR_CODE || (PURCHASES_ERROR_CODE = {}));
    }
  });

  // ../mnt/lamma-site/lamma-app/node_modules/@revenuecat/purchases-typescript-internal-esm/dist/errors.js
  var __extends, UninitializedPurchasesError, UnsupportedPlatformError;
  var init_errors = __esm({
    "../mnt/lamma-site/lamma-app/node_modules/@revenuecat/purchases-typescript-internal-esm/dist/errors.js"() {
      init_error_codes();
      __extends = /* @__PURE__ */ function() {
        var extendStatics = function(d, b) {
          extendStatics = Object.setPrototypeOf || { __proto__: [] } instanceof Array && function(d2, b2) {
            d2.__proto__ = b2;
          } || function(d2, b2) {
            for (var p in b2) if (Object.prototype.hasOwnProperty.call(b2, p)) d2[p] = b2[p];
          };
          return extendStatics(d, b);
        };
        return function(d, b) {
          if (typeof b !== "function" && b !== null)
            throw new TypeError("Class extends value " + String(b) + " is not a constructor or null");
          extendStatics(d, b);
          function __() {
            this.constructor = d;
          }
          d.prototype = b === null ? Object.create(b) : (__.prototype = b.prototype, new __());
        };
      }();
      UninitializedPurchasesError = /** @class */
      function(_super) {
        __extends(UninitializedPurchasesError2, _super);
        function UninitializedPurchasesError2() {
          var _this = _super.call(this, "There is no singleton instance. Make sure you configure Purchases before trying to get the default instance. More info here: https://errors.rev.cat/configuring-sdk") || this;
          Object.setPrototypeOf(_this, UninitializedPurchasesError2.prototype);
          return _this;
        }
        return UninitializedPurchasesError2;
      }(Error);
      UnsupportedPlatformError = /** @class */
      function(_super) {
        __extends(UnsupportedPlatformError2, _super);
        function UnsupportedPlatformError2() {
          var _this = _super.call(this, "This method is not available in the current platform.") || this;
          Object.setPrototypeOf(_this, UnsupportedPlatformError2.prototype);
          return _this;
        }
        return UnsupportedPlatformError2;
      }(Error);
    }
  });

  // ../mnt/lamma-site/lamma-app/node_modules/@revenuecat/purchases-typescript-internal-esm/dist/errorNormalizer.js
  function isRecord(value) {
    return typeof value === "object" && value !== null;
  }
  function readPayload(error) {
    for (var _i = 0, PAYLOAD_KEYS_1 = PAYLOAD_KEYS; _i < PAYLOAD_KEYS_1.length; _i++) {
      var key = PAYLOAD_KEYS_1[_i];
      var candidate = error[key];
      if (isRecord(candidate)) {
        return candidate;
      }
    }
    return {};
  }
  function firstString() {
    var values = [];
    for (var _i = 0; _i < arguments.length; _i++) {
      values[_i] = arguments[_i];
    }
    for (var _a = 0, values_1 = values; _a < values_1.length; _a++) {
      var value = values_1[_a];
      if (typeof value === "string") {
        return value;
      }
    }
    return "";
  }
  function readCode(error, payload) {
    var _a;
    var candidate = (_a = error.code) !== null && _a !== void 0 ? _a : payload.code;
    var code = String(candidate);
    return /^\d+$/.test(code) ? code : void 0;
  }
  function normalizePurchasesError(error) {
    if (!isRecord(error)) {
      return error;
    }
    var payload = readPayload(error);
    var code = readCode(error, payload);
    if (code === void 0) {
      return error;
    }
    error.code = code;
    var userInfo = __assign({}, payload);
    if (typeof userInfo.readableErrorCode !== "string") {
      userInfo.readableErrorCode = firstString(payload.readableErrorCode, error.readableErrorCode);
    }
    error.userInfo = userInfo;
    if (typeof error.message !== "string" || error.message === "") {
      error.message = firstString(payload.message);
    }
    if (typeof error.readableErrorCode !== "string") {
      error.readableErrorCode = userInfo.readableErrorCode;
    }
    if (typeof error.underlyingErrorMessage !== "string") {
      error.underlyingErrorMessage = firstString(payload.underlyingErrorMessage);
    }
    error.userCancelled = code === PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR;
    return error;
  }
  var __assign, PAYLOAD_KEYS;
  var init_errorNormalizer = __esm({
    "../mnt/lamma-site/lamma-app/node_modules/@revenuecat/purchases-typescript-internal-esm/dist/errorNormalizer.js"() {
      init_error_codes();
      __assign = function() {
        __assign = Object.assign || function(t) {
          for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
              t[p] = s[p];
          }
          return t;
        };
        return __assign.apply(this, arguments);
      };
      PAYLOAD_KEYS = ["userInfo", "data", "info"];
    }
  });

  // ../mnt/lamma-site/lamma-app/node_modules/@revenuecat/purchases-typescript-internal-esm/dist/customerInfo.js
  var init_customerInfo = __esm({
    "../mnt/lamma-site/lamma-app/node_modules/@revenuecat/purchases-typescript-internal-esm/dist/customerInfo.js"() {
    }
  });

  // ../mnt/lamma-site/lamma-app/node_modules/@revenuecat/purchases-typescript-internal-esm/dist/offerings.js
  var PACKAGE_TYPE, INTRO_ELIGIBILITY_STATUS, PRODUCT_CATEGORY, PRODUCT_TYPE, PRORATION_MODE, STORE_REPLACEMENT_MODE, BILLING_PLAN_TYPE, RECURRENCE_MODE, OFFER_PAYMENT_MODE, PERIOD_UNIT;
  var init_offerings = __esm({
    "../mnt/lamma-site/lamma-app/node_modules/@revenuecat/purchases-typescript-internal-esm/dist/offerings.js"() {
      (function(PACKAGE_TYPE2) {
        PACKAGE_TYPE2["UNKNOWN"] = "UNKNOWN";
        PACKAGE_TYPE2["CUSTOM"] = "CUSTOM";
        PACKAGE_TYPE2["LIFETIME"] = "LIFETIME";
        PACKAGE_TYPE2["ANNUAL"] = "ANNUAL";
        PACKAGE_TYPE2["SIX_MONTH"] = "SIX_MONTH";
        PACKAGE_TYPE2["THREE_MONTH"] = "THREE_MONTH";
        PACKAGE_TYPE2["TWO_MONTH"] = "TWO_MONTH";
        PACKAGE_TYPE2["MONTHLY"] = "MONTHLY";
        PACKAGE_TYPE2["WEEKLY"] = "WEEKLY";
      })(PACKAGE_TYPE || (PACKAGE_TYPE = {}));
      (function(INTRO_ELIGIBILITY_STATUS2) {
        INTRO_ELIGIBILITY_STATUS2[INTRO_ELIGIBILITY_STATUS2["INTRO_ELIGIBILITY_STATUS_UNKNOWN"] = 0] = "INTRO_ELIGIBILITY_STATUS_UNKNOWN";
        INTRO_ELIGIBILITY_STATUS2[INTRO_ELIGIBILITY_STATUS2["INTRO_ELIGIBILITY_STATUS_INELIGIBLE"] = 1] = "INTRO_ELIGIBILITY_STATUS_INELIGIBLE";
        INTRO_ELIGIBILITY_STATUS2[INTRO_ELIGIBILITY_STATUS2["INTRO_ELIGIBILITY_STATUS_ELIGIBLE"] = 2] = "INTRO_ELIGIBILITY_STATUS_ELIGIBLE";
        INTRO_ELIGIBILITY_STATUS2[INTRO_ELIGIBILITY_STATUS2["INTRO_ELIGIBILITY_STATUS_NO_INTRO_OFFER_EXISTS"] = 3] = "INTRO_ELIGIBILITY_STATUS_NO_INTRO_OFFER_EXISTS";
      })(INTRO_ELIGIBILITY_STATUS || (INTRO_ELIGIBILITY_STATUS = {}));
      (function(PRODUCT_CATEGORY2) {
        PRODUCT_CATEGORY2["NON_SUBSCRIPTION"] = "NON_SUBSCRIPTION";
        PRODUCT_CATEGORY2["SUBSCRIPTION"] = "SUBSCRIPTION";
        PRODUCT_CATEGORY2["UNKNOWN"] = "UNKNOWN";
      })(PRODUCT_CATEGORY || (PRODUCT_CATEGORY = {}));
      (function(PRODUCT_TYPE2) {
        PRODUCT_TYPE2["CONSUMABLE"] = "CONSUMABLE";
        PRODUCT_TYPE2["NON_CONSUMABLE"] = "NON_CONSUMABLE";
        PRODUCT_TYPE2["NON_RENEWABLE_SUBSCRIPTION"] = "NON_RENEWABLE_SUBSCRIPTION";
        PRODUCT_TYPE2["AUTO_RENEWABLE_SUBSCRIPTION"] = "AUTO_RENEWABLE_SUBSCRIPTION";
        PRODUCT_TYPE2["PREPAID_SUBSCRIPTION"] = "PREPAID_SUBSCRIPTION";
        PRODUCT_TYPE2["UNKNOWN"] = "UNKNOWN";
      })(PRODUCT_TYPE || (PRODUCT_TYPE = {}));
      (function(PRORATION_MODE2) {
        PRORATION_MODE2[PRORATION_MODE2["UNKNOWN_SUBSCRIPTION_UPGRADE_DOWNGRADE_POLICY"] = 0] = "UNKNOWN_SUBSCRIPTION_UPGRADE_DOWNGRADE_POLICY";
        PRORATION_MODE2[PRORATION_MODE2["IMMEDIATE_WITH_TIME_PRORATION"] = 1] = "IMMEDIATE_WITH_TIME_PRORATION";
        PRORATION_MODE2[PRORATION_MODE2["IMMEDIATE_AND_CHARGE_PRORATED_PRICE"] = 2] = "IMMEDIATE_AND_CHARGE_PRORATED_PRICE";
        PRORATION_MODE2[PRORATION_MODE2["IMMEDIATE_WITHOUT_PRORATION"] = 3] = "IMMEDIATE_WITHOUT_PRORATION";
        PRORATION_MODE2[PRORATION_MODE2["DEFERRED"] = 6] = "DEFERRED";
        PRORATION_MODE2[PRORATION_MODE2["IMMEDIATE_AND_CHARGE_FULL_PRICE"] = 5] = "IMMEDIATE_AND_CHARGE_FULL_PRICE";
      })(PRORATION_MODE || (PRORATION_MODE = {}));
      (function(STORE_REPLACEMENT_MODE2) {
        STORE_REPLACEMENT_MODE2["WITHOUT_PRORATION"] = "WITHOUT_PRORATION";
        STORE_REPLACEMENT_MODE2["WITH_TIME_PRORATION"] = "WITH_TIME_PRORATION";
        STORE_REPLACEMENT_MODE2["CHARGE_FULL_PRICE"] = "CHARGE_FULL_PRICE";
        STORE_REPLACEMENT_MODE2["CHARGE_PRORATED_PRICE"] = "CHARGE_PRORATED_PRICE";
        STORE_REPLACEMENT_MODE2["DEFERRED"] = "DEFERRED";
      })(STORE_REPLACEMENT_MODE || (STORE_REPLACEMENT_MODE = {}));
      (function(BILLING_PLAN_TYPE2) {
        BILLING_PLAN_TYPE2["UP_FRONT"] = "UP_FRONT";
        BILLING_PLAN_TYPE2["MONTHLY"] = "MONTHLY";
        BILLING_PLAN_TYPE2["UNKNOWN"] = "UNKNOWN";
      })(BILLING_PLAN_TYPE || (BILLING_PLAN_TYPE = {}));
      (function(RECURRENCE_MODE2) {
        RECURRENCE_MODE2[RECURRENCE_MODE2["INFINITE_RECURRING"] = 1] = "INFINITE_RECURRING";
        RECURRENCE_MODE2[RECURRENCE_MODE2["FINITE_RECURRING"] = 2] = "FINITE_RECURRING";
        RECURRENCE_MODE2[RECURRENCE_MODE2["NON_RECURRING"] = 3] = "NON_RECURRING";
      })(RECURRENCE_MODE || (RECURRENCE_MODE = {}));
      (function(OFFER_PAYMENT_MODE2) {
        OFFER_PAYMENT_MODE2["FREE_TRIAL"] = "FREE_TRIAL";
        OFFER_PAYMENT_MODE2["SINGLE_PAYMENT"] = "SINGLE_PAYMENT";
        OFFER_PAYMENT_MODE2["DISCOUNTED_RECURRING_PAYMENT"] = "DISCOUNTED_RECURRING_PAYMENT";
      })(OFFER_PAYMENT_MODE || (OFFER_PAYMENT_MODE = {}));
      (function(PERIOD_UNIT2) {
        PERIOD_UNIT2["DAY"] = "DAY";
        PERIOD_UNIT2["WEEK"] = "WEEK";
        PERIOD_UNIT2["MONTH"] = "MONTH";
        PERIOD_UNIT2["YEAR"] = "YEAR";
        PERIOD_UNIT2["UNKNOWN"] = "UNKNOWN";
      })(PERIOD_UNIT || (PERIOD_UNIT = {}));
    }
  });

  // ../mnt/lamma-site/lamma-app/node_modules/@revenuecat/purchases-typescript-internal-esm/dist/enums.js
  var PURCHASE_TYPE, BILLING_FEATURE, REFUND_REQUEST_STATUS, LOG_LEVEL, IN_APP_MESSAGE_TYPE, ENTITLEMENT_VERIFICATION_MODE, VERIFICATION_RESULT, PAYWALL_RESULT, STOREKIT_VERSION, PURCHASES_ARE_COMPLETED_BY_TYPE;
  var init_enums = __esm({
    "../mnt/lamma-site/lamma-app/node_modules/@revenuecat/purchases-typescript-internal-esm/dist/enums.js"() {
      (function(PURCHASE_TYPE2) {
        PURCHASE_TYPE2["INAPP"] = "inapp";
        PURCHASE_TYPE2["SUBS"] = "subs";
      })(PURCHASE_TYPE || (PURCHASE_TYPE = {}));
      (function(BILLING_FEATURE2) {
        BILLING_FEATURE2[BILLING_FEATURE2["SUBSCRIPTIONS"] = 0] = "SUBSCRIPTIONS";
        BILLING_FEATURE2[BILLING_FEATURE2["SUBSCRIPTIONS_UPDATE"] = 1] = "SUBSCRIPTIONS_UPDATE";
        BILLING_FEATURE2[BILLING_FEATURE2["IN_APP_ITEMS_ON_VR"] = 2] = "IN_APP_ITEMS_ON_VR";
        BILLING_FEATURE2[BILLING_FEATURE2["SUBSCRIPTIONS_ON_VR"] = 3] = "SUBSCRIPTIONS_ON_VR";
        BILLING_FEATURE2[BILLING_FEATURE2["PRICE_CHANGE_CONFIRMATION"] = 4] = "PRICE_CHANGE_CONFIRMATION";
      })(BILLING_FEATURE || (BILLING_FEATURE = {}));
      (function(REFUND_REQUEST_STATUS2) {
        REFUND_REQUEST_STATUS2[REFUND_REQUEST_STATUS2["SUCCESS"] = 0] = "SUCCESS";
        REFUND_REQUEST_STATUS2[REFUND_REQUEST_STATUS2["USER_CANCELLED"] = 1] = "USER_CANCELLED";
        REFUND_REQUEST_STATUS2[REFUND_REQUEST_STATUS2["ERROR"] = 2] = "ERROR";
      })(REFUND_REQUEST_STATUS || (REFUND_REQUEST_STATUS = {}));
      (function(LOG_LEVEL2) {
        LOG_LEVEL2["VERBOSE"] = "VERBOSE";
        LOG_LEVEL2["DEBUG"] = "DEBUG";
        LOG_LEVEL2["INFO"] = "INFO";
        LOG_LEVEL2["WARN"] = "WARN";
        LOG_LEVEL2["ERROR"] = "ERROR";
      })(LOG_LEVEL || (LOG_LEVEL = {}));
      (function(IN_APP_MESSAGE_TYPE2) {
        IN_APP_MESSAGE_TYPE2[IN_APP_MESSAGE_TYPE2["BILLING_ISSUE"] = 0] = "BILLING_ISSUE";
        IN_APP_MESSAGE_TYPE2[IN_APP_MESSAGE_TYPE2["PRICE_INCREASE_CONSENT"] = 1] = "PRICE_INCREASE_CONSENT";
        IN_APP_MESSAGE_TYPE2[IN_APP_MESSAGE_TYPE2["GENERIC"] = 2] = "GENERIC";
        IN_APP_MESSAGE_TYPE2[IN_APP_MESSAGE_TYPE2["WIN_BACK_OFFER"] = 3] = "WIN_BACK_OFFER";
      })(IN_APP_MESSAGE_TYPE || (IN_APP_MESSAGE_TYPE = {}));
      (function(ENTITLEMENT_VERIFICATION_MODE2) {
        ENTITLEMENT_VERIFICATION_MODE2["DISABLED"] = "DISABLED";
        ENTITLEMENT_VERIFICATION_MODE2["INFORMATIONAL"] = "INFORMATIONAL";
      })(ENTITLEMENT_VERIFICATION_MODE || (ENTITLEMENT_VERIFICATION_MODE = {}));
      (function(VERIFICATION_RESULT2) {
        VERIFICATION_RESULT2["NOT_REQUESTED"] = "NOT_REQUESTED";
        VERIFICATION_RESULT2["VERIFIED"] = "VERIFIED";
        VERIFICATION_RESULT2["FAILED"] = "FAILED";
        VERIFICATION_RESULT2["VERIFIED_ON_DEVICE"] = "VERIFIED_ON_DEVICE";
      })(VERIFICATION_RESULT || (VERIFICATION_RESULT = {}));
      (function(PAYWALL_RESULT2) {
        PAYWALL_RESULT2["NOT_PRESENTED"] = "NOT_PRESENTED";
        PAYWALL_RESULT2["ERROR"] = "ERROR";
        PAYWALL_RESULT2["CANCELLED"] = "CANCELLED";
        PAYWALL_RESULT2["PURCHASED"] = "PURCHASED";
        PAYWALL_RESULT2["RESTORED"] = "RESTORED";
      })(PAYWALL_RESULT || (PAYWALL_RESULT = {}));
      (function(STOREKIT_VERSION2) {
        STOREKIT_VERSION2["STOREKIT_1"] = "STOREKIT_1";
        STOREKIT_VERSION2["STOREKIT_2"] = "STOREKIT_2";
        STOREKIT_VERSION2["DEFAULT"] = "DEFAULT";
      })(STOREKIT_VERSION || (STOREKIT_VERSION = {}));
      (function(PURCHASES_ARE_COMPLETED_BY_TYPE2) {
        PURCHASES_ARE_COMPLETED_BY_TYPE2["MY_APP"] = "MY_APP";
        PURCHASES_ARE_COMPLETED_BY_TYPE2["REVENUECAT"] = "REVENUECAT";
      })(PURCHASES_ARE_COMPLETED_BY_TYPE || (PURCHASES_ARE_COMPLETED_BY_TYPE = {}));
    }
  });

  // ../mnt/lamma-site/lamma-app/node_modules/@revenuecat/purchases-typescript-internal-esm/dist/purchaseParams.js
  var init_purchaseParams = __esm({
    "../mnt/lamma-site/lamma-app/node_modules/@revenuecat/purchases-typescript-internal-esm/dist/purchaseParams.js"() {
    }
  });

  // ../mnt/lamma-site/lamma-app/node_modules/@revenuecat/purchases-typescript-internal-esm/dist/purchasesConfiguration.js
  var init_purchasesConfiguration = __esm({
    "../mnt/lamma-site/lamma-app/node_modules/@revenuecat/purchases-typescript-internal-esm/dist/purchasesConfiguration.js"() {
    }
  });

  // ../mnt/lamma-site/lamma-app/node_modules/@revenuecat/purchases-typescript-internal-esm/dist/callbackTypes.js
  var init_callbackTypes = __esm({
    "../mnt/lamma-site/lamma-app/node_modules/@revenuecat/purchases-typescript-internal-esm/dist/callbackTypes.js"() {
    }
  });

  // ../mnt/lamma-site/lamma-app/node_modules/@revenuecat/purchases-typescript-internal-esm/dist/webRedemption.js
  var WebPurchaseRedemptionResultType;
  var init_webRedemption = __esm({
    "../mnt/lamma-site/lamma-app/node_modules/@revenuecat/purchases-typescript-internal-esm/dist/webRedemption.js"() {
      (function(WebPurchaseRedemptionResultType2) {
        WebPurchaseRedemptionResultType2["SUCCESS"] = "SUCCESS";
        WebPurchaseRedemptionResultType2["ERROR"] = "ERROR";
        WebPurchaseRedemptionResultType2["PURCHASE_BELONGS_TO_OTHER_USER"] = "PURCHASE_BELONGS_TO_OTHER_USER";
        WebPurchaseRedemptionResultType2["INVALID_TOKEN"] = "INVALID_TOKEN";
        WebPurchaseRedemptionResultType2["EXPIRED"] = "EXPIRED";
      })(WebPurchaseRedemptionResultType || (WebPurchaseRedemptionResultType = {}));
    }
  });

  // ../mnt/lamma-site/lamma-app/node_modules/@revenuecat/purchases-typescript-internal-esm/dist/storefront.js
  var init_storefront = __esm({
    "../mnt/lamma-site/lamma-app/node_modules/@revenuecat/purchases-typescript-internal-esm/dist/storefront.js"() {
    }
  });

  // ../mnt/lamma-site/lamma-app/node_modules/@revenuecat/purchases-typescript-internal-esm/dist/virtualCurrency.js
  var init_virtualCurrency = __esm({
    "../mnt/lamma-site/lamma-app/node_modules/@revenuecat/purchases-typescript-internal-esm/dist/virtualCurrency.js"() {
    }
  });

  // ../mnt/lamma-site/lamma-app/node_modules/@revenuecat/purchases-typescript-internal-esm/dist/paywallInteractionEvent.js
  var init_paywallInteractionEvent = __esm({
    "../mnt/lamma-site/lamma-app/node_modules/@revenuecat/purchases-typescript-internal-esm/dist/paywallInteractionEvent.js"() {
    }
  });

  // ../mnt/lamma-site/lamma-app/node_modules/@revenuecat/purchases-typescript-internal-esm/dist/index.js
  var init_dist2 = __esm({
    "../mnt/lamma-site/lamma-app/node_modules/@revenuecat/purchases-typescript-internal-esm/dist/index.js"() {
      init_errors();
      init_errorNormalizer();
      init_customerInfo();
      init_offerings();
      init_enums();
      init_purchaseParams();
      init_purchasesConfiguration();
      init_callbackTypes();
      init_webRedemption();
      init_storefront();
      init_virtualCurrency();
      init_paywallInteractionEvent();
    }
  });

  // ../mnt/lamma-site/lamma-app/node_modules/@revenuecat/purchases-capacitor/dist/esm/web.js
  var web_exports8 = {};
  __export(web_exports8, {
    PurchasesWeb: () => PurchasesWeb
  });
  var PurchasesWeb;
  var init_web8 = __esm({
    "../mnt/lamma-site/lamma-app/node_modules/@revenuecat/purchases-capacitor/dist/esm/web.js"() {
      init_dist();
      init_dist2();
      PurchasesWeb = class extends WebPlugin {
        constructor() {
          super(...arguments);
          this.shouldMockWebResults = false;
          this.webNotSupportedErrorMessage = "Web not supported in this plugin.";
          this.mockEmptyCustomerInfo = {
            entitlements: {
              all: {},
              active: {},
              verification: VERIFICATION_RESULT.NOT_REQUESTED
            },
            activeSubscriptions: [],
            allPurchasedProductIdentifiers: [],
            latestExpirationDate: null,
            firstSeen: "2023-08-31T15:11:21.445Z",
            originalAppUserId: "mock-web-user-id",
            requestDate: "2023-08-31T15:11:21.445Z",
            allExpirationDates: {},
            allPurchaseDates: {},
            originalApplicationVersion: null,
            originalPurchaseDate: null,
            managementURL: null,
            nonSubscriptionTransactions: [],
            subscriptionsByProductIdentifier: {}
          };
          this.mockEmptyVirtualCurrencies = {
            all: {}
          };
        }
        configure(_configuration) {
          return this.mockNonReturningFunctionIfEnabled("configure");
        }
        parseAsWebPurchaseRedemption(_options) {
          return this.mockReturningFunctionIfEnabled("parseAsWebPurchaseRedemption", { webPurchaseRedemption: null });
        }
        redeemWebPurchase(_options) {
          return this.mockReturningFunctionIfEnabled("redeemWebPurchase", {
            result: WebPurchaseRedemptionResultType.INVALID_TOKEN
          });
        }
        setMockWebResults(options) {
          this.shouldMockWebResults = options.shouldMockWebResults;
          return Promise.resolve();
        }
        setSimulatesAskToBuyInSandbox(_simulatesAskToBuyInSandbox) {
          return this.mockNonReturningFunctionIfEnabled("setSimulatesAskToBuyInSandbox");
        }
        addCustomerInfoUpdateListener(_customerInfoUpdateListener) {
          return this.mockReturningFunctionIfEnabled("addCustomerInfoUpdateListener", "mock-callback-id");
        }
        removeCustomerInfoUpdateListener(_options) {
          return this.mockReturningFunctionIfEnabled("removeCustomerInfoUpdateListener", { wasRemoved: false });
        }
        addShouldPurchasePromoProductListener(_shouldPurchasePromoProductListener) {
          return this.mockReturningFunctionIfEnabled("addShouldPurchasePromoProductListener", "mock-callback-id");
        }
        removeShouldPurchasePromoProductListener(_listenerToRemove) {
          return this.mockReturningFunctionIfEnabled("removeShouldPurchasePromoProductListener", { wasRemoved: false });
        }
        getOfferings() {
          const mockOfferings = {
            all: {},
            current: null
          };
          return this.mockReturningFunctionIfEnabled("getOfferings", mockOfferings);
        }
        getCurrentOfferingForPlacement(_options) {
          const mockOffering = null;
          return this.mockReturningFunctionIfEnabled("getCurrentOfferingForPlacement", mockOffering);
        }
        syncAttributesAndOfferingsIfNeeded() {
          const mockOfferings = {
            all: {},
            current: null
          };
          return this.mockReturningFunctionIfEnabled("syncAttributesAndOfferingsIfNeeded", mockOfferings);
        }
        getProducts(_options) {
          const mockProducts = { products: [] };
          return this.mockReturningFunctionIfEnabled("getProducts", mockProducts);
        }
        purchaseStoreProduct(_options) {
          const mockPurchaseResult = {
            productIdentifier: _options.product.identifier,
            customerInfo: this.mockEmptyCustomerInfo,
            transaction: this.mockTransaction(_options.product.identifier)
          };
          return this.mockReturningFunctionIfEnabled("purchaseStoreProduct", mockPurchaseResult);
        }
        purchaseDiscountedProduct(_options) {
          const mockPurchaseResult = {
            productIdentifier: _options.product.identifier,
            customerInfo: this.mockEmptyCustomerInfo,
            transaction: this.mockTransaction(_options.product.identifier)
          };
          return this.mockReturningFunctionIfEnabled("purchaseDiscountedProduct", mockPurchaseResult);
        }
        purchasePackage(_options) {
          const mockPurchaseResult = {
            productIdentifier: _options.aPackage.product.identifier,
            customerInfo: this.mockEmptyCustomerInfo,
            transaction: this.mockTransaction(_options.aPackage.product.identifier)
          };
          return this.mockReturningFunctionIfEnabled("purchasePackage", mockPurchaseResult);
        }
        purchaseSubscriptionOption(_options) {
          const mockPurchaseResult = {
            productIdentifier: _options.subscriptionOption.productId,
            customerInfo: this.mockEmptyCustomerInfo,
            transaction: this.mockTransaction(_options.subscriptionOption.productId)
          };
          return this.mockReturningFunctionIfEnabled("purchaseSubscriptionOption", mockPurchaseResult);
        }
        purchaseDiscountedPackage(_options) {
          const mockPurchaseResult = {
            productIdentifier: _options.aPackage.product.identifier,
            customerInfo: this.mockEmptyCustomerInfo,
            transaction: this.mockTransaction(_options.aPackage.product.identifier)
          };
          return this.mockReturningFunctionIfEnabled("purchaseDiscountedPackage", mockPurchaseResult);
        }
        restorePurchases() {
          const mockResponse = { customerInfo: this.mockEmptyCustomerInfo };
          return this.mockReturningFunctionIfEnabled("restorePurchases", mockResponse);
        }
        recordPurchase(options) {
          const mockResponse = {
            transaction: this.mockTransaction(options.productID)
          };
          return this.mockReturningFunctionIfEnabled("recordPurchase", mockResponse);
        }
        getAppUserID() {
          return this.mockReturningFunctionIfEnabled("getAppUserID", {
            appUserID: "test-web-user-id"
          });
        }
        getStorefront() {
          return this.mockReturningFunctionIfEnabled("getStorefront", {
            countryCode: "USA"
          });
        }
        logIn(_appUserID) {
          const mockLogInResult = {
            customerInfo: this.mockEmptyCustomerInfo,
            created: false
          };
          return this.mockReturningFunctionIfEnabled("logIn", mockLogInResult);
        }
        logOut() {
          const mockResponse = { customerInfo: this.mockEmptyCustomerInfo };
          return this.mockReturningFunctionIfEnabled("logOut", mockResponse);
        }
        setLogLevel(_level) {
          return this.mockNonReturningFunctionIfEnabled("setLogLevel");
        }
        setLogHandler(_logHandler) {
          return this.mockNonReturningFunctionIfEnabled("setLogHandler");
        }
        getCustomerInfo() {
          const mockResponse = { customerInfo: this.mockEmptyCustomerInfo };
          return this.mockReturningFunctionIfEnabled("getCustomerInfo", mockResponse);
        }
        syncPurchases() {
          return this.mockNonReturningFunctionIfEnabled("syncPurchases");
        }
        syncObserverModeAmazonPurchase(_options) {
          return this.mockNonReturningFunctionIfEnabled("syncObserverModeAmazonPurchase");
        }
        syncAmazonPurchase(_options) {
          return this.mockNonReturningFunctionIfEnabled("syncAmazonPurchase");
        }
        enableAdServicesAttributionTokenCollection() {
          return this.mockNonReturningFunctionIfEnabled("enableAdServicesAttributionTokenCollection");
        }
        isAnonymous() {
          const mockResponse = { isAnonymous: false };
          return this.mockReturningFunctionIfEnabled("isAnonymous", mockResponse);
        }
        checkTrialOrIntroductoryPriceEligibility(_productIdentifiers) {
          return this.mockReturningFunctionIfEnabled("checkTrialOrIntroductoryPriceEligibility", {});
        }
        getPromotionalOffer(_options) {
          return this.mockReturningFunctionIfEnabled("getPromotionalOffer", void 0);
        }
        getEligibleWinBackOffersForProduct(_options) {
          return this.mockReturningFunctionIfEnabled("getEligibleWinBackOffersForProduct", { eligibleWinBackOffers: [] });
        }
        getEligibleWinBackOffersForPackage(_options) {
          return this.mockReturningFunctionIfEnabled("getEligibleWinBackOffersForPackage", { eligibleWinBackOffers: [] });
        }
        purchaseProductWithWinBackOffer(_options) {
          return this.mockReturningFunctionIfEnabled("purchaseProductWithWinBackOffer", void 0);
        }
        purchasePackageWithWinBackOffer(_options) {
          return this.mockReturningFunctionIfEnabled("purchasePackageWithWinBackOffer", void 0);
        }
        invalidateCustomerInfoCache() {
          return this.mockNonReturningFunctionIfEnabled("invalidateCustomerInfoCache");
        }
        presentCodeRedemptionSheet() {
          return this.mockNonReturningFunctionIfEnabled("presentCodeRedemptionSheet");
        }
        setAttributes(_attributes) {
          return this.mockNonReturningFunctionIfEnabled("setAttributes");
        }
        setEmail(_email) {
          return this.mockNonReturningFunctionIfEnabled("setEmail");
        }
        setPhoneNumber(_phoneNumber) {
          return this.mockNonReturningFunctionIfEnabled("setPhoneNumber");
        }
        setDisplayName(_displayName) {
          return this.mockNonReturningFunctionIfEnabled("setDisplayName");
        }
        setPushToken(_pushToken) {
          return this.mockNonReturningFunctionIfEnabled("setPushToken");
        }
        setProxyURL(_url) {
          return this.mockNonReturningFunctionIfEnabled("setProxyURL");
        }
        collectDeviceIdentifiers() {
          return this.mockNonReturningFunctionIfEnabled("collectDeviceIdentifiers");
        }
        setAdjustID(_adjustID) {
          return this.mockNonReturningFunctionIfEnabled("setAdjustID");
        }
        setAppsflyerID(_appsflyerID) {
          return this.mockNonReturningFunctionIfEnabled("setAppsflyerID");
        }
        setFBAnonymousID(_fbAnonymousID) {
          return this.mockNonReturningFunctionIfEnabled("setFBAnonymousID");
        }
        setMparticleID(_mparticleID) {
          return this.mockNonReturningFunctionIfEnabled("setMparticleID");
        }
        setCleverTapID(_cleverTapID) {
          return this.mockNonReturningFunctionIfEnabled("setCleverTapID");
        }
        setMixpanelDistinctID(_mixpanelDistinctID) {
          return this.mockNonReturningFunctionIfEnabled("setMixpanelDistinctID");
        }
        setFirebaseAppInstanceID(_firebaseAppInstanceID) {
          return this.mockNonReturningFunctionIfEnabled("setFirebaseAppInstanceID");
        }
        setOnesignalID(_onesignalID) {
          return this.mockNonReturningFunctionIfEnabled("setOnesignalID");
        }
        setOnesignalUserID(_onesignalUserID) {
          return this.mockNonReturningFunctionIfEnabled("setOnesignalUserID");
        }
        setSingularDeviceID(_singularDeviceID) {
          return this.mockNonReturningFunctionIfEnabled("setSingularDeviceID");
        }
        setAirshipChannelID(_airshipChannelID) {
          return this.mockNonReturningFunctionIfEnabled("setAirshipChannelID");
        }
        setMediaSource(_mediaSource) {
          return this.mockNonReturningFunctionIfEnabled("setMediaSource");
        }
        setCampaign(_campaign) {
          return this.mockNonReturningFunctionIfEnabled("setCampaign");
        }
        setAdGroup(_adGroup) {
          return this.mockNonReturningFunctionIfEnabled("setAdGroup");
        }
        setAd(_ad) {
          return this.mockNonReturningFunctionIfEnabled("setAd");
        }
        setKeyword(_keyword) {
          return this.mockNonReturningFunctionIfEnabled("setKeyword");
        }
        setCreative(_creative) {
          return this.mockNonReturningFunctionIfEnabled("setCreative");
        }
        canMakePayments(_features) {
          return this.mockReturningFunctionIfEnabled("canMakePayments", {
            canMakePayments: true
          });
        }
        beginRefundRequestForActiveEntitlement() {
          const mockResult = {
            refundRequestStatus: REFUND_REQUEST_STATUS.USER_CANCELLED
          };
          return this.mockReturningFunctionIfEnabled("beginRefundRequestForActiveEntitlement", mockResult);
        }
        beginRefundRequestForEntitlement(_entitlementInfo) {
          const mockResult = {
            refundRequestStatus: REFUND_REQUEST_STATUS.USER_CANCELLED
          };
          return this.mockReturningFunctionIfEnabled("beginRefundRequestForEntitlement", mockResult);
        }
        beginRefundRequestForProduct(_storeProduct) {
          const mockResult = {
            refundRequestStatus: REFUND_REQUEST_STATUS.USER_CANCELLED
          };
          return this.mockReturningFunctionIfEnabled("beginRefundRequestForProduct", mockResult);
        }
        showInAppMessages(_options) {
          return this.mockNonReturningFunctionIfEnabled("showInAppMessages");
        }
        isConfigured() {
          const mockResult = { isConfigured: true };
          return this.mockReturningFunctionIfEnabled("isConfigured", mockResult);
        }
        overridePreferredUILocale(_options) {
          return this.mockNonReturningFunctionIfEnabled("overridePreferredUILocale");
        }
        getVirtualCurrencies() {
          return this.mockReturningFunctionIfEnabled("getVirtualCurrencies", {
            virtualCurrencies: this.mockEmptyVirtualCurrencies
          });
        }
        invalidateVirtualCurrenciesCache() {
          return this.mockNonReturningFunctionIfEnabled("invalidateVirtualCurrenciesCache");
        }
        getCachedVirtualCurrencies() {
          return this.mockReturningFunctionIfEnabled("getCachedVirtualCurrencies", {
            cachedVirtualCurrencies: this.mockEmptyVirtualCurrencies
          });
        }
        trackCustomPaywallImpression(_options) {
          return this.mockNonReturningFunctionIfEnabled("trackCustomPaywallImpression");
        }
        mockTransaction(productIdentifier) {
          return {
            productIdentifier,
            purchaseDate: (/* @__PURE__ */ new Date()).toISOString(),
            transactionIdentifier: "",
            purchaseToken: null,
            originalJson: null,
            signature: null
          };
        }
        mockNonReturningFunctionIfEnabled(functionName) {
          if (!this.shouldMockWebResults) {
            return Promise.reject(this.webNotSupportedErrorMessage);
          }
          console.log(`${functionName} called on web with mocking enabled. No-op`);
          return Promise.resolve();
        }
        mockReturningFunctionIfEnabled(functionName, returnValue) {
          if (!this.shouldMockWebResults) {
            return Promise.reject(this.webNotSupportedErrorMessage);
          }
          console.log(`${functionName} called on web with mocking enabled. Returning mocked value`);
          return Promise.resolve(returnValue);
        }
      };
    }
  });

  // ../mnt/lamma-site/lamma-app/node_modules/@capacitor/app-launcher/dist/esm/web.js
  var web_exports9 = {};
  __export(web_exports9, {
    AppLauncherWeb: () => AppLauncherWeb
  });
  var AppLauncherWeb;
  var init_web9 = __esm({
    "../mnt/lamma-site/lamma-app/node_modules/@capacitor/app-launcher/dist/esm/web.js"() {
      init_dist();
      AppLauncherWeb = class extends WebPlugin {
        async canOpenUrl(_options) {
          return { value: true };
        }
        async openUrl(options) {
          window.open(options.url, "_blank");
          return { completed: true };
        }
      };
    }
  });

  // ../mnt/lamma-site/lamma-app/node_modules/@capgo/capacitor-updater/dist/esm/definitions.js
  var AppUpdateAvailability, FlexibleUpdateInstallStatus, AppUpdateResultCode;
  var init_definitions2 = __esm({
    "../mnt/lamma-site/lamma-app/node_modules/@capgo/capacitor-updater/dist/esm/definitions.js"() {
      (function(AppUpdateAvailability2) {
        AppUpdateAvailability2[AppUpdateAvailability2["UNKNOWN"] = 0] = "UNKNOWN";
        AppUpdateAvailability2[AppUpdateAvailability2["UPDATE_NOT_AVAILABLE"] = 1] = "UPDATE_NOT_AVAILABLE";
        AppUpdateAvailability2[AppUpdateAvailability2["UPDATE_AVAILABLE"] = 2] = "UPDATE_AVAILABLE";
        AppUpdateAvailability2[AppUpdateAvailability2["UPDATE_IN_PROGRESS"] = 3] = "UPDATE_IN_PROGRESS";
      })(AppUpdateAvailability || (AppUpdateAvailability = {}));
      (function(FlexibleUpdateInstallStatus2) {
        FlexibleUpdateInstallStatus2[FlexibleUpdateInstallStatus2["UNKNOWN"] = 0] = "UNKNOWN";
        FlexibleUpdateInstallStatus2[FlexibleUpdateInstallStatus2["PENDING"] = 1] = "PENDING";
        FlexibleUpdateInstallStatus2[FlexibleUpdateInstallStatus2["DOWNLOADING"] = 2] = "DOWNLOADING";
        FlexibleUpdateInstallStatus2[FlexibleUpdateInstallStatus2["INSTALLING"] = 3] = "INSTALLING";
        FlexibleUpdateInstallStatus2[FlexibleUpdateInstallStatus2["INSTALLED"] = 4] = "INSTALLED";
        FlexibleUpdateInstallStatus2[FlexibleUpdateInstallStatus2["FAILED"] = 5] = "FAILED";
        FlexibleUpdateInstallStatus2[FlexibleUpdateInstallStatus2["CANCELED"] = 6] = "CANCELED";
        FlexibleUpdateInstallStatus2[FlexibleUpdateInstallStatus2["DOWNLOADED"] = 11] = "DOWNLOADED";
      })(FlexibleUpdateInstallStatus || (FlexibleUpdateInstallStatus = {}));
      (function(AppUpdateResultCode2) {
        AppUpdateResultCode2[AppUpdateResultCode2["OK"] = 0] = "OK";
        AppUpdateResultCode2[AppUpdateResultCode2["CANCELED"] = 1] = "CANCELED";
        AppUpdateResultCode2[AppUpdateResultCode2["FAILED"] = 2] = "FAILED";
        AppUpdateResultCode2[AppUpdateResultCode2["NOT_AVAILABLE"] = 3] = "NOT_AVAILABLE";
        AppUpdateResultCode2[AppUpdateResultCode2["NOT_ALLOWED"] = 4] = "NOT_ALLOWED";
        AppUpdateResultCode2[AppUpdateResultCode2["INFO_MISSING"] = 5] = "INFO_MISSING";
      })(AppUpdateResultCode || (AppUpdateResultCode = {}));
    }
  });

  // ../mnt/lamma-site/lamma-app/node_modules/@capgo/capacitor-updater/dist/esm/web.js
  var web_exports10 = {};
  __export(web_exports10, {
    CapacitorUpdaterWeb: () => CapacitorUpdaterWeb
  });
  var BUNDLE_BUILTIN, CapacitorUpdaterWeb;
  var init_web10 = __esm({
    "../mnt/lamma-site/lamma-app/node_modules/@capgo/capacitor-updater/dist/esm/web.js"() {
      init_dist();
      init_definitions2();
      BUNDLE_BUILTIN = {
        status: "success",
        version: "",
        downloaded: "1970-01-01T00:00:00.000Z",
        id: "builtin",
        checksum: ""
      };
      CapacitorUpdaterWeb = class extends WebPlugin {
        async setStatsUrl(options) {
          console.warn("Cannot setStatsUrl in web", options);
          return;
        }
        async setUpdateUrl(options) {
          console.warn("Cannot setUpdateUrl in web", options);
          return;
        }
        async setChannelUrl(options) {
          console.warn("Cannot setChannelUrl in web", options);
          return;
        }
        async download(options) {
          console.warn("Cannot download version in web", options);
          return BUNDLE_BUILTIN;
        }
        async next(options) {
          console.warn("Cannot set next version in web", options);
          return BUNDLE_BUILTIN;
        }
        async isAutoUpdateEnabled() {
          console.warn("Cannot get isAutoUpdateEnabled in web");
          return { enabled: false };
        }
        async set(options) {
          console.warn("Cannot set active bundle in web", options);
          return;
        }
        async startPreviewSession(options) {
          console.warn("Cannot start preview session in web", options);
          return;
        }
        async listPreviews() {
          console.warn("Cannot list previews in web");
          return { previews: [], currentBundle: BUNDLE_BUILTIN };
        }
        async setPreview(options) {
          console.warn("Cannot set preview in web", options);
          return;
        }
        async resetPreview() {
          console.warn("Cannot reset preview in web");
          return;
        }
        async deletePreview(options) {
          console.warn("Cannot delete preview in web", options);
          return { removed: false, deleted: false };
        }
        async checkPreviewUpdate(options) {
          console.warn("Cannot check preview update in web", options);
          throw this.unimplemented("Preview updates are not available on web platform");
        }
        async updatePreview(options) {
          console.warn("Cannot update preview in web", options);
          throw this.unimplemented("Preview updates are not available on web platform");
        }
        async getDeviceId() {
          console.warn("Cannot get ID in web");
          return { deviceId: "default" };
        }
        async getBuiltinVersion() {
          console.warn("Cannot get version in web");
          return { version: "default" };
        }
        async getPluginVersion() {
          console.warn("Cannot get plugin version in web");
          return { version: "default" };
        }
        async delete(options) {
          console.warn("Cannot delete bundle in web", options);
        }
        async setBundleError(options) {
          console.warn("Cannot setBundleError in web", options);
          return BUNDLE_BUILTIN;
        }
        async list() {
          console.warn("Cannot list bundles in web");
          return { bundles: [] };
        }
        async reset(options) {
          console.warn("Cannot reset version in web", options);
        }
        async current() {
          console.warn("Cannot get current bundle in web");
          return { bundle: BUNDLE_BUILTIN, native: "0.0.0" };
        }
        async reload() {
          console.warn("Cannot reload current bundle in web");
          return;
        }
        async getLatest() {
          console.warn("Cannot getLatest current bundle in web");
          return {
            version: "0.0.0",
            message: "Cannot getLatest current bundle in web"
          };
        }
        async triggerUpdateCheck() {
          console.warn("Cannot triggerUpdateCheck in web");
          return { status: "unavailable", queued: false };
        }
        async getMissingBundleFiles(options) {
          var _a, _b, _c;
          console.warn("Cannot inspect missing bundle files in web", { manifestLength: (_b = (_a = options.manifest) === null || _a === void 0 ? void 0 : _a.length) !== null && _b !== void 0 ? _b : 0 });
          const missing = (_c = options.manifest) !== null && _c !== void 0 ? _c : [];
          return {
            missing,
            total: missing.length,
            missingCount: missing.length,
            reusableCount: 0
          };
        }
        async getBundleDownloadSize(options) {
          var _a, _b, _c, _d, _e;
          console.warn("Cannot estimate bundle download size in web", { manifestLength: (_b = (_a = options.manifest) === null || _a === void 0 ? void 0 : _a.length) !== null && _b !== void 0 ? _b : 0 });
          return {
            totalSize: 0,
            knownFiles: 0,
            unknownFiles: (_d = (_c = options.manifest) === null || _c === void 0 ? void 0 : _c.length) !== null && _d !== void 0 ? _d : 0,
            files: ((_e = options.manifest) !== null && _e !== void 0 ? _e : []).map((entry) => ({
              file_name: entry.file_name,
              file_hash: entry.file_hash,
              download_url: entry.download_url,
              error: "unavailable"
            }))
          };
        }
        async setChannel(options) {
          console.warn("Cannot setChannel in web", options);
          return {
            status: "error",
            error: "Cannot setChannel in web"
          };
        }
        async unsetChannel(options) {
          console.warn("Cannot unsetChannel in web", options);
          return;
        }
        async setCustomId(options) {
          console.warn("Cannot setCustomId in web", options);
          return;
        }
        async getChannel() {
          console.warn("Cannot getChannel in web");
          return {
            status: "error",
            error: "Cannot getChannel in web"
          };
        }
        async listChannels() {
          console.warn("Cannot listChannels in web");
          throw {
            message: "Cannot listChannels in web",
            error: "platform_not_supported"
          };
        }
        async notifyAppReady() {
          return { bundle: BUNDLE_BUILTIN };
        }
        async setMultiDelay(options) {
          console.warn("Cannot setMultiDelay in web", options === null || options === void 0 ? void 0 : options.delayConditions);
          return;
        }
        async cancelDelay() {
          console.warn("Cannot cancelDelay in web");
          return;
        }
        async isAutoUpdateAvailable() {
          console.warn("Cannot isAutoUpdateAvailable in web");
          return { available: false };
        }
        async getCurrentBundle() {
          console.warn("Cannot get current bundle in web");
          return BUNDLE_BUILTIN;
        }
        async getNextBundle() {
          return Promise.resolve(null);
        }
        async getFailedUpdate() {
          console.warn("Cannot getFailedUpdate in web");
          return null;
        }
        async setShakeMenu(_options) {
          throw this.unimplemented("Shake menu not available on web platform");
        }
        async isShakeMenuEnabled() {
          return Promise.resolve({ enabled: false, gesture: "shake" });
        }
        async setShakeChannelSelector(_options) {
          throw this.unimplemented("Shake channel selector not available on web platform");
        }
        async isShakeChannelSelectorEnabled() {
          return Promise.resolve({ enabled: false });
        }
        async getAppId() {
          console.warn("Cannot getAppId in web");
          return { appId: "default" };
        }
        async setAppId(options) {
          console.warn("Cannot setAppId in web", options);
          return;
        }
        // ============================================================================
        // App Store / Play Store Update Methods (Web stubs)
        // ============================================================================
        async getAppUpdateInfo(_options) {
          console.warn("getAppUpdateInfo is not available on web platform");
          return {
            currentVersionName: "0.0.0",
            currentVersionCode: "0",
            updateAvailability: AppUpdateAvailability.UNKNOWN
          };
        }
        async openAppStore(_options) {
          throw this.unimplemented("openAppStore is not available on web platform");
        }
        async performImmediateUpdate() {
          throw this.unimplemented("performImmediateUpdate is only available on Android");
        }
        async startFlexibleUpdate() {
          throw this.unimplemented("startFlexibleUpdate is only available on Android");
        }
        async completeFlexibleUpdate() {
          throw this.unimplemented("completeFlexibleUpdate is only available on Android");
        }
      };
    }
  });

  // ../mnt/lamma-site/lamma-app/node_modules/@capacitor-community/speech-recognition/dist/esm/web.js
  var web_exports11 = {};
  __export(web_exports11, {
    SpeechRecognition: () => SpeechRecognition,
    SpeechRecognitionWeb: () => SpeechRecognitionWeb
  });
  var SpeechRecognitionWeb, SpeechRecognition;
  var init_web11 = __esm({
    "../mnt/lamma-site/lamma-app/node_modules/@capacitor-community/speech-recognition/dist/esm/web.js"() {
      init_dist();
      SpeechRecognitionWeb = class extends WebPlugin {
        available() {
          throw this.unimplemented("Method not implemented on web.");
        }
        start(_options) {
          throw this.unimplemented("Method not implemented on web.");
        }
        stop() {
          throw this.unimplemented("Method not implemented on web.");
        }
        getSupportedLanguages() {
          throw this.unimplemented("Method not implemented on web.");
        }
        hasPermission() {
          throw this.unimplemented("Method not implemented on web.");
        }
        isListening() {
          throw this.unimplemented("Method not implemented on web.");
        }
        requestPermission() {
          throw this.unimplemented("Method not implemented on web.");
        }
        checkPermissions() {
          throw this.unimplemented("Method not implemented on web.");
        }
        requestPermissions() {
          throw this.unimplemented("Method not implemented on web.");
        }
      };
      SpeechRecognition = new SpeechRecognitionWeb();
    }
  });

  // ../mnt/lamma-site/lamma-app/node_modules/@capacitor-firebase/analytics/dist/esm/index.js
  init_dist();
  init_definitions();
  var FirebaseAnalytics = registerPlugin("FirebaseAnalytics", {
    web: () => Promise.resolve().then(() => (init_web(), web_exports)).then((m) => new m.FirebaseAnalyticsWeb())
  });

  // ../mnt/lamma-site/lamma-app/node_modules/@capacitor-firebase/messaging/dist/esm/index.js
  init_dist();

  // ../mnt/lamma-site/lamma-app/node_modules/@capacitor-firebase/messaging/dist/esm/definitions.js
  var Importance;
  (function(Importance2) {
    Importance2[Importance2["Min"] = 1] = "Min";
    Importance2[Importance2["Low"] = 2] = "Low";
    Importance2[Importance2["Default"] = 3] = "Default";
    Importance2[Importance2["High"] = 4] = "High";
    Importance2[Importance2["Max"] = 5] = "Max";
  })(Importance || (Importance = {}));
  var Visibility;
  (function(Visibility2) {
    Visibility2[Visibility2["Secret"] = -1] = "Secret";
    Visibility2[Visibility2["Private"] = 0] = "Private";
    Visibility2[Visibility2["Public"] = 1] = "Public";
  })(Visibility || (Visibility = {}));

  // ../mnt/lamma-site/lamma-app/node_modules/@capacitor-firebase/messaging/dist/esm/index.js
  var FirebaseMessaging = registerPlugin("FirebaseMessaging", {
    web: () => Promise.resolve().then(() => (init_web2(), web_exports2)).then((m) => new m.FirebaseMessagingWeb())
  });

  // ../mnt/lamma-site/lamma-app/src/native.js
  init_dist();

  // ../mnt/lamma-site/lamma-app/node_modules/@capacitor/screen-orientation/dist/esm/index.js
  init_dist();
  var ScreenOrientation = registerPlugin("ScreenOrientation", {
    web: () => Promise.resolve().then(() => (init_web3(), web_exports3)).then((m) => new m.ScreenOrientationWeb())
  });

  // ../mnt/lamma-site/lamma-app/node_modules/@capacitor/status-bar/dist/esm/index.js
  init_dist();

  // ../mnt/lamma-site/lamma-app/node_modules/@capacitor/status-bar/dist/esm/definitions.js
  var Style;
  (function(Style2) {
    Style2["Dark"] = "DARK";
    Style2["Light"] = "LIGHT";
    Style2["Default"] = "DEFAULT";
  })(Style || (Style = {}));
  var Animation;
  (function(Animation2) {
    Animation2["None"] = "NONE";
    Animation2["Slide"] = "SLIDE";
    Animation2["Fade"] = "FADE";
  })(Animation || (Animation = {}));

  // ../mnt/lamma-site/lamma-app/node_modules/@capacitor/status-bar/dist/esm/index.js
  var StatusBar = registerPlugin("StatusBar");

  // ../mnt/lamma-site/lamma-app/node_modules/@capacitor/splash-screen/dist/esm/index.js
  init_dist();
  var SplashScreen = registerPlugin("SplashScreen", {
    web: () => Promise.resolve().then(() => (init_web4(), web_exports4)).then((m) => new m.SplashScreenWeb())
  });

  // ../mnt/lamma-site/lamma-app/node_modules/@capacitor-community/keep-awake/dist/esm/index.js
  init_dist();
  var KeepAwake = registerPlugin("KeepAwake", {
    web: () => Promise.resolve().then(() => (init_web5(), web_exports5)).then((m) => new m.KeepAwakeWeb())
  });

  // ../mnt/lamma-site/lamma-app/node_modules/@capacitor-community/admob/dist/esm/index.js
  init_dist();

  // ../mnt/lamma-site/lamma-app/node_modules/@capacitor-community/admob/dist/esm/native-ads/native-ad-feed.js
  init_dist();

  // ../mnt/lamma-site/lamma-app/node_modules/@capacitor-community/admob/dist/esm/native-ads/native-ad-template.enum.js
  var NativeAdTemplate;
  (function(NativeAdTemplate2) {
    NativeAdTemplate2["Small"] = "small";
    NativeAdTemplate2["Medium"] = "medium";
  })(NativeAdTemplate || (NativeAdTemplate = {}));

  // ../mnt/lamma-site/lamma-app/node_modules/@capacitor-community/admob/dist/esm/native-ads/native-ad-feed.js
  var bridge;
  var configureNativeAdBridge = (adMobBridge) => {
    bridge = adMobBridge;
  };

  // ../mnt/lamma-site/lamma-app/node_modules/@capacitor-community/admob/dist/esm/definitions.js
  var MaxAdContentRating;
  (function(MaxAdContentRating2) {
    MaxAdContentRating2["General"] = "General";
    MaxAdContentRating2["ParentalGuidance"] = "ParentalGuidance";
    MaxAdContentRating2["Teen"] = "Teen";
    MaxAdContentRating2["MatureAudience"] = "MatureAudience";
  })(MaxAdContentRating || (MaxAdContentRating = {}));

  // ../mnt/lamma-site/lamma-app/node_modules/@capacitor-community/admob/dist/esm/banner/banner-ad-plugin-events.enum.js
  var BannerAdPluginEvents;
  (function(BannerAdPluginEvents2) {
    BannerAdPluginEvents2["SizeChanged"] = "bannerAdSizeChanged";
    BannerAdPluginEvents2["Loaded"] = "bannerAdLoaded";
    BannerAdPluginEvents2["FailedToLoad"] = "bannerAdFailedToLoad";
    BannerAdPluginEvents2["Opened"] = "bannerAdOpened";
    BannerAdPluginEvents2["Closed"] = "bannerAdClosed";
    BannerAdPluginEvents2["AdImpression"] = "bannerAdImpression";
    BannerAdPluginEvents2["AdPaid"] = "bannerAdPaid";
  })(BannerAdPluginEvents || (BannerAdPluginEvents = {}));

  // ../mnt/lamma-site/lamma-app/node_modules/@capacitor-community/admob/dist/esm/banner/banner-ad-position.enum.js
  var BannerAdPosition;
  (function(BannerAdPosition2) {
    BannerAdPosition2["TOP_CENTER"] = "TOP_CENTER";
    BannerAdPosition2["CENTER"] = "CENTER";
    BannerAdPosition2["BOTTOM_CENTER"] = "BOTTOM_CENTER";
  })(BannerAdPosition || (BannerAdPosition = {}));

  // ../mnt/lamma-site/lamma-app/node_modules/@capacitor-community/admob/dist/esm/banner/banner-ad-size.enum.js
  var BannerAdSize;
  (function(BannerAdSize2) {
    BannerAdSize2["BANNER"] = "BANNER";
    BannerAdSize2["FULL_BANNER"] = "FULL_BANNER";
    BannerAdSize2["LARGE_BANNER"] = "LARGE_BANNER";
    BannerAdSize2["MEDIUM_RECTANGLE"] = "MEDIUM_RECTANGLE";
    BannerAdSize2["LEADERBOARD"] = "LEADERBOARD";
    BannerAdSize2["ADAPTIVE_BANNER"] = "ADAPTIVE_BANNER";
    BannerAdSize2["SMART_BANNER"] = "SMART_BANNER";
  })(BannerAdSize || (BannerAdSize = {}));

  // ../mnt/lamma-site/lamma-app/node_modules/@capacitor-community/admob/dist/esm/interstitial/interstitial-ad-plugin-events.enum.js
  var InterstitialAdPluginEvents;
  (function(InterstitialAdPluginEvents2) {
    InterstitialAdPluginEvents2["Loaded"] = "interstitialAdLoaded";
    InterstitialAdPluginEvents2["FailedToLoad"] = "interstitialAdFailedToLoad";
    InterstitialAdPluginEvents2["Showed"] = "interstitialAdShowed";
    InterstitialAdPluginEvents2["FailedToShow"] = "interstitialAdFailedToShow";
    InterstitialAdPluginEvents2["Dismissed"] = "interstitialAdDismissed";
    InterstitialAdPluginEvents2["AdImpression"] = "interstitialAdImpression";
  })(InterstitialAdPluginEvents || (InterstitialAdPluginEvents = {}));

  // ../mnt/lamma-site/lamma-app/node_modules/@capacitor-community/admob/dist/esm/reward-interstitial/reward-interstitial-ad-plugin-events.enum.js
  var RewardInterstitialAdPluginEvents;
  (function(RewardInterstitialAdPluginEvents2) {
    RewardInterstitialAdPluginEvents2["Loaded"] = "onRewardedInterstitialAdLoaded";
    RewardInterstitialAdPluginEvents2["FailedToLoad"] = "onRewardedInterstitialAdFailedToLoad";
    RewardInterstitialAdPluginEvents2["Showed"] = "onRewardedInterstitialAdShowed";
    RewardInterstitialAdPluginEvents2["FailedToShow"] = "onRewardedInterstitialAdFailedToShow";
    RewardInterstitialAdPluginEvents2["Dismissed"] = "onRewardedInterstitialAdDismissed";
    RewardInterstitialAdPluginEvents2["Rewarded"] = "onRewardedInterstitialAdReward";
    RewardInterstitialAdPluginEvents2["AdImpression"] = "onRewardedInterstitialAdImpression";
  })(RewardInterstitialAdPluginEvents || (RewardInterstitialAdPluginEvents = {}));

  // ../mnt/lamma-site/lamma-app/node_modules/@capacitor-community/admob/dist/esm/reward/reward-ad-plugin-events.enum.js
  var RewardAdPluginEvents;
  (function(RewardAdPluginEvents2) {
    RewardAdPluginEvents2["adClicked"] = "onRewardedVideoAdClicked";
    RewardAdPluginEvents2["Loaded"] = "onRewardedVideoAdLoaded";
    RewardAdPluginEvents2["FailedToLoad"] = "onRewardedVideoAdFailedToLoad";
    RewardAdPluginEvents2["Showed"] = "onRewardedVideoAdShowed";
    RewardAdPluginEvents2["FailedToShow"] = "onRewardedVideoAdFailedToShow";
    RewardAdPluginEvents2["Dismissed"] = "onRewardedVideoAdDismissed";
    RewardAdPluginEvents2["Rewarded"] = "onRewardedVideoAdReward";
    RewardAdPluginEvents2["AdImpression"] = "onRewardedVideoAdImpression";
  })(RewardAdPluginEvents || (RewardAdPluginEvents = {}));

  // ../mnt/lamma-site/lamma-app/node_modules/@capacitor-community/admob/dist/esm/consent/index.js
  init_consent_status_enum();

  // ../mnt/lamma-site/lamma-app/node_modules/@capacitor-community/admob/dist/esm/consent/consent-debug-geography.enum.js
  var AdmobConsentDebugGeography;
  (function(AdmobConsentDebugGeography2) {
    AdmobConsentDebugGeography2[AdmobConsentDebugGeography2["DISABLED"] = 0] = "DISABLED";
    AdmobConsentDebugGeography2[AdmobConsentDebugGeography2["EEA"] = 1] = "EEA";
    AdmobConsentDebugGeography2[AdmobConsentDebugGeography2["NOT_EEA"] = 2] = "NOT_EEA";
    AdmobConsentDebugGeography2[AdmobConsentDebugGeography2["US"] = 3] = "US";
    AdmobConsentDebugGeography2[AdmobConsentDebugGeography2["OTHER"] = 4] = "OTHER";
  })(AdmobConsentDebugGeography || (AdmobConsentDebugGeography = {}));

  // ../mnt/lamma-site/lamma-app/node_modules/@capacitor-community/admob/dist/esm/shared/ad-mob-revenue-data.interface.js
  var AdValuePrecision;
  (function(AdValuePrecision2) {
    AdValuePrecision2[AdValuePrecision2["Unknown"] = 0] = "Unknown";
    AdValuePrecision2[AdValuePrecision2["Estimated"] = 1] = "Estimated";
    AdValuePrecision2[AdValuePrecision2["PublisherProvided"] = 2] = "PublisherProvided";
    AdValuePrecision2[AdValuePrecision2["Precise"] = 3] = "Precise";
  })(AdValuePrecision || (AdValuePrecision = {}));

  // ../mnt/lamma-site/lamma-app/node_modules/@capacitor-community/admob/dist/esm/app-open/app-open-ad-plugin-events.enum.js
  var AppOpenAdPluginEvents;
  (function(AppOpenAdPluginEvents2) {
    AppOpenAdPluginEvents2["Loaded"] = "appOpenAdLoaded";
    AppOpenAdPluginEvents2["FailedToLoad"] = "appOpenAdFailedToLoad";
    AppOpenAdPluginEvents2["Opened"] = "appOpenAdOpened";
    AppOpenAdPluginEvents2["Closed"] = "appOpenAdClosed";
    AppOpenAdPluginEvents2["FailedToShow"] = "appOpenAdFailedToShow";
    AppOpenAdPluginEvents2["AdImpression"] = "appOpenAdImpression";
  })(AppOpenAdPluginEvents || (AppOpenAdPluginEvents = {}));

  // ../mnt/lamma-site/lamma-app/node_modules/@capacitor-community/admob/dist/esm/native-ads/native-ad-plugin-events.enum.js
  var NativeAdPluginEvents;
  (function(NativeAdPluginEvents2) {
    NativeAdPluginEvents2["Loaded"] = "nativeAdLoaded";
    NativeAdPluginEvents2["FailedToLoad"] = "nativeAdFailedToLoad";
    NativeAdPluginEvents2["Clicked"] = "nativeAdClicked";
    NativeAdPluginEvents2["AdImpression"] = "nativeAdImpression";
    NativeAdPluginEvents2["Opened"] = "nativeAdOpened";
    NativeAdPluginEvents2["Closed"] = "nativeAdClosed";
    NativeAdPluginEvents2["AdPaid"] = "nativeAdPaid";
  })(NativeAdPluginEvents || (NativeAdPluginEvents = {}));

  // ../mnt/lamma-site/lamma-app/node_modules/@capacitor-community/admob/dist/esm/index.js
  var nativeAdBridge = registerPlugin("AdMob", {
    web: () => Promise.resolve().then(() => (init_web6(), web_exports6)).then((m) => new m.AdMobWeb())
  });
  var AdMob = nativeAdBridge;
  configureNativeAdBridge(nativeAdBridge);

  // ../mnt/lamma-site/lamma-app/node_modules/@capacitor/app/dist/esm/index.js
  init_dist();
  var App = registerPlugin("App", {
    web: () => Promise.resolve().then(() => (init_web7(), web_exports7)).then((m) => new m.AppWeb())
  });

  // ../mnt/lamma-site/lamma-app/node_modules/@revenuecat/purchases-capacitor/dist/esm/index.js
  init_dist();
  init_dist2();

  // ../mnt/lamma-site/lamma-app/node_modules/@revenuecat/purchases-capacitor/dist/esm/definitions.js
  init_dist2();

  // ../mnt/lamma-site/lamma-app/node_modules/@revenuecat/purchases-capacitor/dist/esm/index.js
  var nativePlugin = registerPlugin("Purchases", {
    web: () => Promise.resolve().then(() => (init_web8(), web_exports8)).then((m) => new m.PurchasesWeb())
  });
  function normalizeRejection(result) {
    if (!(result instanceof Promise)) {
      return result;
    }
    const normalized = result.then(void 0, (error) => {
      throw normalizePurchasesError(error);
    });
    const remove = result.remove;
    if (typeof remove === "function") {
      normalized.remove = remove;
    }
    return normalized;
  }
  function normalizeRedemptionError(result) {
    if (!(result instanceof Promise)) {
      return result;
    }
    return result.then((redemption) => {
      normalizePurchasesError(redemption === null || redemption === void 0 ? void 0 : redemption.error);
      return redemption;
    });
  }
  function getNativeTrackCustomPaywallImpressionOptions(options) {
    var _a;
    const offering = options === null || options === void 0 ? void 0 : options.offering;
    const nativeOptions = {};
    if ((options === null || options === void 0 ? void 0 : options.paywallId) != null) {
      nativeOptions.paywallId = options.paywallId;
    }
    if (offering != null) {
      nativeOptions.offeringId = offering.identifier;
      const presentedOfferingContext = (_a = offering.availablePackages[0]) === null || _a === void 0 ? void 0 : _a.presentedOfferingContext;
      if (presentedOfferingContext != null) {
        nativeOptions.presentedOfferingContext = presentedOfferingContext;
      }
    } else if ((options === null || options === void 0 ? void 0 : options.offeringId) != null) {
      nativeOptions.offeringId = options.offeringId;
    }
    return nativeOptions;
  }
  function toNativeArgs(prop, args) {
    if (prop !== "trackCustomPaywallImpression") {
      return args;
    }
    return [getNativeTrackCustomPaywallImpressionOptions(args[0])];
  }
  var Purchases = new Proxy(nativePlugin, {
    get(target, prop, receiver) {
      const value = Reflect.get(target, prop, receiver);
      if (typeof value !== "function") {
        return value;
      }
      return new Proxy(value, {
        apply: (method, _thisArg, args) => {
          const result = normalizeRejection(Reflect.apply(method, target, toNativeArgs(prop, args)));
          return prop === "redeemWebPurchase" ? normalizeRedemptionError(result) : result;
        }
      });
    }
  });

  // ../mnt/lamma-site/lamma-app/node_modules/@capacitor/app-launcher/dist/esm/index.js
  init_dist();
  var AppLauncher = registerPlugin("AppLauncher", {
    web: () => Promise.resolve().then(() => (init_web9(), web_exports9)).then((m) => new m.AppLauncherWeb())
  });

  // ../mnt/lamma-site/lamma-app/node_modules/@capgo/capacitor-updater/dist/esm/index.js
  init_dist();

  // ../mnt/lamma-site/lamma-app/node_modules/@capgo/capacitor-updater/dist/esm/history.js
  var KEEP_FLAG_KEY = "__capgo_keep_url_path_after_reload";
  var HISTORY_STORAGE_KEY = "__capgo_history_stack__";
  var MAX_STACK_ENTRIES = 100;
  var isBrowser = typeof window !== "undefined" && typeof document !== "undefined" && typeof history !== "undefined";
  if (isBrowser) {
    const win = window;
    if (!win.__capgoHistoryPatched) {
      win.__capgoHistoryPatched = true;
      const isFeatureConfigured = () => {
        try {
          if (win.__capgoKeepUrlPathAfterReload) {
            return true;
          }
        } catch (_a) {
        }
        try {
          return window.localStorage.getItem(KEEP_FLAG_KEY) === "1";
        } catch (_b) {
          return false;
        }
      };
      const readStored = () => {
        try {
          const raw = window.sessionStorage.getItem(HISTORY_STORAGE_KEY);
          if (!raw) {
            return { stack: [], index: -1 };
          }
          const parsed = JSON.parse(raw);
          if (!parsed || !Array.isArray(parsed.stack) || typeof parsed.index !== "number") {
            return { stack: [], index: -1 };
          }
          return parsed;
        } catch (_a) {
          return { stack: [], index: -1 };
        }
      };
      const writeStored = (stack, index) => {
        try {
          window.sessionStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify({ stack, index }));
        } catch (_a) {
        }
      };
      const clearStored = () => {
        try {
          window.sessionStorage.removeItem(HISTORY_STORAGE_KEY);
        } catch (_a) {
        }
      };
      const normalize = (url) => {
        try {
          const base = url !== null && url !== void 0 ? url : window.location.href;
          const parsed = new URL(base instanceof URL ? base.toString() : base, window.location.href);
          return `${parsed.pathname}${parsed.search}${parsed.hash}`;
        } catch (_a) {
          return null;
        }
      };
      const trimStack = (stack, index) => {
        if (stack.length <= MAX_STACK_ENTRIES) {
          return { stack, index };
        }
        const start = stack.length - MAX_STACK_ENTRIES;
        const trimmed = stack.slice(start);
        const adjustedIndex = Math.max(0, index - start);
        return { stack: trimmed, index: adjustedIndex };
      };
      const runWhenReady = (fn) => {
        if (document.readyState === "complete" || document.readyState === "interactive") {
          fn();
        } else {
          window.addEventListener("DOMContentLoaded", fn, { once: true });
        }
      };
      let featureActive = false;
      let isRestoring = false;
      let restoreScheduled = false;
      const ensureCurrentTracked = () => {
        if (!featureActive) {
          return;
        }
        const stored = readStored();
        const current = normalize();
        if (!current) {
          return;
        }
        if (stored.stack.length === 0) {
          stored.stack.push(current);
          stored.index = 0;
          writeStored(stored.stack, stored.index);
          return;
        }
        if (stored.index < 0 || stored.index >= stored.stack.length) {
          stored.index = stored.stack.length - 1;
        }
        if (stored.stack[stored.index] !== current) {
          stored.stack[stored.index] = current;
          writeStored(stored.stack, stored.index);
        }
      };
      const record = (url, replace) => {
        if (!featureActive || isRestoring) {
          return;
        }
        const normalized = normalize(url);
        if (!normalized) {
          return;
        }
        let { stack, index } = readStored();
        if (stack.length === 0) {
          stack.push(normalized);
          index = stack.length - 1;
        } else if (replace) {
          if (index < 0 || index >= stack.length) {
            index = stack.length - 1;
          }
          stack[index] = normalized;
        } else {
          if (index >= stack.length - 1) {
            stack.push(normalized);
            index = stack.length - 1;
          } else {
            stack = stack.slice(0, index + 1);
            stack.push(normalized);
            index = stack.length - 1;
          }
        }
        ({ stack, index } = trimStack(stack, index));
        writeStored(stack, index);
      };
      const restoreHistory = () => {
        if (!featureActive || isRestoring) {
          return;
        }
        const stored = readStored();
        if (stored.stack.length === 0) {
          ensureCurrentTracked();
          return;
        }
        const targetIndex = stored.index >= 0 && stored.index < stored.stack.length ? stored.index : stored.stack.length - 1;
        const normalizedCurrent = normalize();
        if (stored.stack.length === 1 && normalizedCurrent === stored.stack[0]) {
          return;
        }
        const firstEntry = stored.stack[0];
        if (!firstEntry) {
          return;
        }
        isRestoring = true;
        try {
          history.replaceState(history.state, document.title, firstEntry);
          for (let i = 1; i < stored.stack.length; i += 1) {
            history.pushState(history.state, document.title, stored.stack[i]);
          }
        } catch (_a) {
          isRestoring = false;
          return;
        }
        isRestoring = false;
        const currentIndex = stored.stack.length - 1;
        const offset = targetIndex - currentIndex;
        if (offset !== 0) {
          history.go(offset);
        } else {
          history.replaceState(history.state, document.title, stored.stack[targetIndex]);
          window.dispatchEvent(new PopStateEvent("popstate"));
        }
      };
      const scheduleRestore = () => {
        if (!featureActive || restoreScheduled) {
          return;
        }
        restoreScheduled = true;
        runWhenReady(() => {
          restoreScheduled = false;
          restoreHistory();
        });
      };
      let originalPushState = null;
      let originalReplaceState = null;
      const popstateHandler = () => {
        if (!featureActive || isRestoring) {
          return;
        }
        const normalized = normalize();
        if (!normalized) {
          return;
        }
        const stored = readStored();
        const idx = stored.stack.lastIndexOf(normalized);
        if (idx >= 0) {
          stored.index = idx;
        } else {
          stored.stack.push(normalized);
          stored.index = stored.stack.length - 1;
        }
        const trimmed = trimStack(stored.stack, stored.index);
        writeStored(trimmed.stack, trimmed.index);
      };
      const patchHistory = () => {
        if (originalPushState && originalReplaceState) {
          return;
        }
        originalPushState = history.pushState;
        originalReplaceState = history.replaceState;
        history.pushState = function pushStatePatched(state, title, url) {
          const result = originalPushState === null || originalPushState === void 0 ? void 0 : originalPushState.call(history, state, title, url);
          record(url, false);
          return result;
        };
        history.replaceState = function replaceStatePatched(state, title, url) {
          const result = originalReplaceState === null || originalReplaceState === void 0 ? void 0 : originalReplaceState.call(history, state, title, url);
          record(url, true);
          return result;
        };
        window.addEventListener("popstate", popstateHandler);
      };
      const unpatchHistory = () => {
        if (originalPushState) {
          history.pushState = originalPushState;
          originalPushState = null;
        }
        if (originalReplaceState) {
          history.replaceState = originalReplaceState;
          originalReplaceState = null;
        }
        window.removeEventListener("popstate", popstateHandler);
      };
      const setFeatureActive = (enabled) => {
        if (featureActive === enabled) {
          if (featureActive) {
            ensureCurrentTracked();
            scheduleRestore();
          }
          return;
        }
        featureActive = enabled;
        if (featureActive) {
          patchHistory();
          ensureCurrentTracked();
          scheduleRestore();
        } else {
          unpatchHistory();
          clearStored();
        }
      };
      window.addEventListener("CapacitorUpdaterKeepUrlPathAfterReload", (event) => {
        var _a;
        const evt = event;
        const enabled = (_a = evt === null || evt === void 0 ? void 0 : evt.detail) === null || _a === void 0 ? void 0 : _a.enabled;
        if (typeof enabled === "boolean") {
          win.__capgoKeepUrlPathAfterReload = enabled;
          setFeatureActive(enabled);
        } else {
          win.__capgoKeepUrlPathAfterReload = true;
          setFeatureActive(true);
        }
      });
      setFeatureActive(isFeatureConfigured());
    }
  }

  // ../mnt/lamma-site/lamma-app/node_modules/@capgo/capacitor-updater/dist/esm/index.js
  init_definitions2();
  var CapacitorUpdater = registerPlugin("CapacitorUpdater", {
    web: () => Promise.resolve().then(() => (init_web10(), web_exports10)).then((m) => new m.CapacitorUpdaterWeb())
  });

  // ../mnt/lamma-site/lamma-app/node_modules/@capacitor-community/speech-recognition/dist/esm/index.js
  init_dist();
  var SpeechRecognition2 = registerPlugin("SpeechRecognition", {
    web: () => Promise.resolve().then(() => (init_web11(), web_exports11)).then((m) => new m.SpeechRecognitionWeb())
  });

  // ../mnt/lamma-site/lamma-app/src/config.js
  var config_default = {
    appId: "com.lammagame.app",
    // نفس appId في capacitor.config.json
    ads: {
      testMode: false,
      everyQuestions: 4,
      // إعلان بملء الشاشة بعد كل كم سؤال
      ios: {
        banner: "ca-app-pub-5902304972941230/8672294872",
        interstitial: "ca-app-pub-5902304972941230/3182410455",
        endVideo: "ca-app-pub-5902304972941230/5270168119",
        // فيديو بس، بنهاية اللعبة
        reward: "ca-app-pub-5902304972941230/1921528586"
        // 1.6: إعلان بمكافأة (توكن)
      },
      android: {
        banner: "ca-app-pub-5902304972941230/2736915257",
        interstitial: "ca-app-pub-5902304972941230/5726040675",
        endVideo: "ca-app-pub-5902304972941230/5569551011",
        // فيديو بس، بنهاية اللعبة
        reward: "ca-app-pub-5902304972941230/4140497814"
        // 1.6: إعلان بمكافأة (توكن)
      }
    },
    // «ولا كلمة»: إذا تركته فارغاً، الباركود يفتح بحث Google وفيه الكلمة (يشتغل على أي هاتف).
    // اختياري: إذا رفعت مجلد site/ على موقعك، ضع رابط site/w/ هنا لتظهر الكلمة بصفحة لمّة.
    wordUrl: "https://lamma-game.com/w/",
    links: {
      // صفحة سياسة الخصوصية (فعّل مشاركتها للعامة، أو انقلها لموقعك من مجلد site/)
      privacy: "https://lamma-game.com/privacy.html",
      support: "https://lamma-game.com/support.html",
      // شروط الاستخدام القياسية من آبل (مقبولة للمتجرين)
      terms: "https://www.apple.com/legal/internet-services/itunes/dev/stdeula/",
      // بعد ما ينزل التطبيق: روابط المتاجر (يطلع زر «حمّل التطبيق» بالموقع)
      appStore: "https://apps.apple.com/app/id6838073936",
      playStore: ""
    },
    // «فقرات الجمهور» المشتركة: إعدادات Firebase (Project settings ← Your apps ← Web app ← Config)
    // هذي القيم مو سرية، تنحط بأي موقع. اتركها فارغة حتى تسوي مشروع Firebase.
    firebase: { apiKey: "AIzaSyDmAV2cTx-pQosmU0DggTjbDEUloxGPX0g", authDomain: "lamma-dca65.firebaseapp.com", projectId: "lamma-dca65", storageBucket: "lamma-dca65.firebasestorage.app", messagingSenderId: "190206323633", appId: "1:190206323633:web:c3a9b9cf06ea3ec29e6b90", measurementId: "G-D0PZFXDFYC" },
    // فيديوهات «فقرات الجمهور» المنشورة: Supabase Storage (مجاني بدون بطاقة). المفتاح العام مسموح ينحط بالتطبيق.
    supabase: { url: "https://glszkrahkprxbwidhvxo.supabase.co", key: "sb_publishable_dUPcx8kxPk9n9rC_1sPDeA_LjTdlfRW", bucket: "crowd", maxMB: 15 },
    // إعلانات الموقع (داخل اللعبة كل 4 أسئلة): رقم الناشر من AdSense، مثل "ca-pub-1234567890123456"
    // اتركه فارغاً حتى يوافق جوجل. testMode يعرض إعلانات تجريبية.
    adsense: { client: "ca-pub-5902304972941230", testMode: false },
    revenuecat: {
      // من لوحة RevenueCat: Project settings > API keys
      ios: "\u0636\u0639 \u0645\u0641\u062A\u0627\u062D RevenueCat \u0627\u0644\u062E\u0627\u0635 \u0628\u0627\u0644\u0622\u064A\u0641\u0648\u0646 \u0647\u0646\u0627",
      android: "\u0636\u0639 \u0645\u0641\u062A\u0627\u062D RevenueCat \u0627\u0644\u062E\u0627\u0635 \u0628\u0627\u0644\u0623\u0646\u062F\u0631\u0648\u064A\u062F \u0647\u0646\u0627",
      entitlement: "premium"
      // اسم الصلاحية في RevenueCat
    }
  };

  // ../mnt/lamma-site/lamma-app/src/native.js
  var isNative = Capacitor.isNativePlatform();
  var iapEnabled = (() => {
    const k = config_default.revenuecat[Capacitor.getPlatform()];
    return !!k && !k.startsWith("\u0636\u0639");
  })();
  var platform = Capacitor.getPlatform();
  var ids = config_default.ads[platform] || {};
  var privacyOptionsRequired = false;
  var adsStarted = false;
  var adsReady = false;
  var bannerShown = false;
  var adStage = "off";
  var rcReady = false;
  var safe = async (fn, fallback) => {
    try {
      return await fn();
    } catch (e) {
      console.warn("[lamma]", e);
      return fallback;
    }
  };
  async function initScreen() {
    if (!isNative) return;
    await safe(() => ScreenOrientation.unlock());
    await safe(() => StatusBar.hide());
    await safe(() => KeepAwake.keepAwake());
    await safe(() => SplashScreen.hide());
  }
  async function initAds() {
    if (!isNative || adsStarted) return;
    adsStarted = true;
    adStage = "initialize";
    await Promise.race([safe(() => AdMob.initialize({ initializeForTesting: config_default.ads.testMode })), new Promise((r) => setTimeout(r, 1e4))]);
    adStage = "consent";
    await safe(async () => {
      const info = await Promise.race([AdMob.requestConsentInfo(), new Promise((r, x) => setTimeout(() => x(new Error("consent timeout")), 8e3))]);
      adsNo = info.canRequestAds === false;
      if (info.isConsentFormAvailable && info.status === "REQUIRED") await AdMob.showConsentForm();
      const after = await AdMob.requestConsentInfo();
      adsNo = after.canRequestAds === false;
      privacyOptionsRequired = after.privacyOptionsRequirementStatus === "REQUIRED";
    });
    /* 23 ديسمبر: سؤال التتبع (آيفون) ما يطلع بالفتحة، يطلع ويّا أول «شوف إعلان». وقبله ما نحمّل إعلان */
    adStage = "att";
    attWait = await trackPending();
    /* 26 ديسمبر: گوگل گالت ماكو موافقة = ما نطلب إعلان، ونسأل من جديد من يضغط «شوف إعلان». إذا ما ردت (نت ضعيف) نكمل عادي */
    adsReady = !adsNo;
    if (adsNo) adsStarted = false;
  }
  var attWait = false, adsNo = false;
  var attCap = (p, ms, v) => Promise.race([p, new Promise((r) => setTimeout(() => r(v), ms))]);
  async function trackPending() {
    if (platform !== "ios" || !isNative) return false;
    const t = await attCap(safe(() => AdMob.trackingAuthorizationStatus(), null), 2e3, null);
    return !!t && t.status === "notDetermined";
  }
  async function trackAsk() {
    try {
      if (await trackPending()) await attCap(safe(() => AdMob.requestTrackingAuthorization(), null), 12e4, null);
    } finally {
      attWait = false;
    }
  }
  /* ===== محرك إعلان المكافأة (23 ديسمبر) =====
     القواعد: طلب واحد بنفس الوقت، ماكو إعادة تلقائية بالخلفية، وكل انتظار إله سقف وقت.
     بنسخ من أداة AdMob: إذا اللاعب سكّر الإعلان بدري، showRewardVideoAd ما ترد أبداً. لذلك نعتمد على الأحداث، مو على ردّها. */
  var RW = { ad: false, t: 0, ld: null, busy: false, fails: 0, last: 0, code: "", err: null, serr: null, stuck: false };
  var rwErr = (e) => ({ code: e && e.code != null ? String(e.code) : "", msg: String(e && (e.message || e.errorMessage) || e || "").slice(0, 160) });
  var rwSleep = (ms) => new Promise((r) => setTimeout(r, ms));
  var rwCap = (p, ms, v) => Promise.race([p, rwSleep(ms).then(() => v)]);
  var rwFresh = () => RW.ad && Date.now() - RW.t < 50 * 6e4;
  function prepareReward() {
    if (!adsReady || !ids.reward) return Promise.resolve(false);
    if (rwFresh()) return Promise.resolve(true);
    if (RW.ld) return RW.ld;
    RW.ad = false;
    RW.last = Date.now();
    const job = AdMob.prepareRewardVideoAd({ adId: ids.reward, isTesting: config_default.ads.testMode }).then(() => {
      RW.ad = true;
      RW.t = Date.now();
      RW.fails = 0;
      RW.code = "";
      RW.err = null;
      return true;
    }, (e) => {
      RW.fails++;
      RW.err = rwErr(e);
      RW.code = RW.err.code || RW.err.msg;
      return false;
    });
    /* إذا جوجل ما رد بـ25 ثانية نفك القفل حتى الضغطة الجاية تطلب من جديد */
    const cur = rwCap(job, 25e3, false).finally(() => {
      if (RW.ld === cur) RW.ld = null;
    });
    RW.ld = cur;
    return cur;
  }
  /* تحميل مسبق هادئ: من يفتح المتجر أو الرصيد يقل. بعد الفشل ينتظر دقيقة على الأقل */
  function warmReward() {
    /* بعد الفشل: ننتظر دقيقة، ثم دقيقتين، ثم 4 (وبالأكثر 8)، حتى جوجل ما توقف الطلبات */
    if (attWait || RW.busy || RW.fails && Date.now() - RW.last < 6e4 * Math.min(8, Math.pow(2, RW.fails - 1))) return;
    prepareReward();
  }
  /* ليش ما طلع الإعلان؟ من كود ورسالة AdMob، وتختلف بين آيفون وأندرويد */
  function adClass(x) {
    const m = x.msg.toLowerCase(), c = x.code, ios = platform === "ios";
    if (navigator.onLine === false) return "offline";
    if (/not approved|account.*(disabled|suspended)/.test(m)) return "account";
    if (/too many recently failed/.test(m)) return "throttle";
    if (/publisher misconfiguration|consent/.test(m)) return "consent";
    if (/ad unit doesn.t match|app id|application identifier|invalid ad unit|cannot determine request type/.test(m)) return "setup";
    if (/no fill|no ad to show|no ads? (returned|available)/.test(m)) return "nofill";
    if (/timed? ?out/.test(m)) return "timeout";
    if (/network|internet|connection|unable to resolve host/.test(m)) return "net";
    const t = ios ? { 0: "setup", 1: "nofill", 2: "net", 3: "server", 5: "timeout", 9: "nofill", 11: "internal", 12: "setup", 13: "server", 20: "setup" } : { 0: "internal", 1: "setup", 2: "net", 3: "nofill", 8: "setup", 9: "nofill", 11: "setup" };
    return t[c] || "other";
  }
  function rewardWhy() {
    const n = { code: "", msg: "" };
    if (!ids.reward) return { r: "setup", code: "", msg: "no ad unit id" };
    if (navigator.onLine === false) return { r: "offline", ...n };
    if (!adsReady) return { r: "init", code: "", msg: "stage " + adStage };
    if (RW.stuck) return { r: "stuck", ...n };
    if (RW.serr) return { r: "show", ...RW.serr };
    if (RW.err) return { r: adClass(RW.err), ...RW.err };
    return { r: "slow", ...n };
  }
  function playReward() {
    RW.serr = null;
    RW.stuck = false;
    return new Promise(async (res) => {
      let got = false, showed = false, done = false, hs = [];
      const T = [];
      const fin = (r) => {
        if (done) return;
        done = true;
        T.forEach(clearTimeout);
        hs.forEach((h) => h && safe(() => h.remove()));
        res(got ? "ok" : r);
      };
      const on = (ev, f) => rwCap(safe(() => AdMob.addListener(ev, f), null), 1500, null);
      hs = await Promise.all([
        on(RewardAdPluginEvents.Showed, () => {
          showed = true;
        }),
        on(RewardAdPluginEvents.Rewarded, () => {
          got = true;
        }),
        /* المكافأة ممكن توصل ورا التسكير بلحظة */
        on(RewardAdPluginEvents.Dismissed, () => setTimeout(() => fin("closed"), got ? 60 : 700)),
        on(RewardAdPluginEvents.FailedToShow, (e) => {
          RW.serr = rwErr(e);
          fin("none");
        })
      ]);
      T.push(setTimeout(() => {
        if (!showed && !got) {
          RW.serr = { code: "", msg: "never shown" };
          fin("none");
        }
      }, 12e3), setTimeout(() => {
        if (!got) RW.stuck = true;
        fin("stuck");
      }, 24e4));
      try {
        Promise.resolve(AdMob.showRewardVideoAd({ adId: ids.reward })).then((i) => {
          if (i && (i.amount > 0 || i.type)) got = true;
          if (!hs[2]) setTimeout(() => fin("closed"), 400);
        }, (e) => {
          if (!showed) RW.serr = rwErr(e);
          setTimeout(() => fin(showed ? "closed" : "none"), 900);
        });
      } catch (e) {
        fin("none");
      }
    });
  }
  /* يرجع دائماً، وبوقت محدود: ok شافه كامل | closed سكّره بدري | stuck علّگ 4 دقايق | none ماكو إعلان | offline | busy | cancel */
  async function rewardAd(o) {
    o = o || {};
    if (!isNative || !ids.reward) return "none";
    if (RW.busy) return "busy";
    RW.busy = true;
    RW.serr = null;
    RW.stuck = false;
    const end = Date.now() + (o.wait || 12e3), stop = () => !!(o.cancelled && o.cancelled());
    try {
      if (navigator.onLine === false && !rwFresh()) return "offline";
      if (!adsReady) {
        initAds();
        while (!adsReady && Date.now() < end && !stop()) await rwSleep(200);
      }
      for (let n = 0; n < 3 && !rwFresh() && !stop() && Date.now() < end - 300; n++) {
        if (n) await rwSleep(1200);
        let ok = null;
        prepareReward().then((v) => ok = v);
        while (ok === null && Date.now() < end && !stop()) await rwSleep(100);
      }
      if (stop()) return "cancel";
      if (!rwFresh()) return navigator.onLine === false ? "offline" : "none";
      RW.ad = false;
      try {
        o.onShow && o.onShow();
      } catch (e) {
      }
      return await playReward();
    } catch (e) {
      return "none";
    } finally {
      RW.busy = false;
    }
  }
  if (isNative) safe(() => App.addListener("appUrlOpen", (e) => {
    try {
      window.dispatchEvent(new CustomEvent("lamma-url", { detail: e.url }));
    } catch (x) {
    }
  }));
  var launchUrl = () => safe(async () => {
    const r = await App.getLaunchUrl();
    return r && r.url;
  }, null);
  var iState = "idle";
  var iLoadT = 0;
  var iFails = 0;
  async function prepareInterstitial() {
    if (!adsReady || !ids.interstitial || iState !== "idle") return;
    iState = "loading";
    const ok = await safe(async () => {
      await AdMob.prepareInterstitial({ adId: ids.interstitial, isTesting: config_default.ads.testMode });
      return true;
    }, false);
    iState = ok ? "ready" : "idle";
    iLoadT = Date.now();
    if (ok) iFails = 0;
    else {
      iFails++;
      setTimeout(prepareInterstitial, Math.min(6e4, 5e3 * iFails));
    }
  }
  function interstitialReadyNow() {
    return iState === "ready" && Date.now() - iLoadT < 55 * 6e4;
  }
  async function showInterstitial() {
    if (!adsReady) return false;
    if (iState === "ready" && !interstitialReadyNow()) iState = "idle";
    if (iState !== "ready") {
      prepareInterstitial();
      return false;
    }
    iState = "idle";
    const shown = await new Promise(async (res) => {
      let done = false, hs = [];
      const fin = (v) => {
        if (done) return;
        done = true;
        clearTimeout(cap);
        hs.forEach((h) => safe(() => h.remove()));
        res(v);
      };
      const cap = setTimeout(() => fin(true), 12e4);
      hs = await Promise.all([
        safe(() => AdMob.addListener(InterstitialAdPluginEvents.Dismissed, () => fin(true)), null),
        safe(() => AdMob.addListener(InterstitialAdPluginEvents.FailedToShow, () => fin(false)), null)
      ]);
      hs = hs.filter(Boolean);
      try {
        await AdMob.showInterstitial();
      } catch (e) {
        fin(false);
      }
    });
    prepareInterstitial();
    return shown;
  }
  function preloadEndAd() {
  }
  async function showEndAd() {
    return false;
  }
  async function initPurchases() {
    if (!isNative) return;
    const apiKey = config_default.revenuecat[platform];
    if (!apiKey || apiKey.startsWith("\u0636\u0639")) return;
    await safe(async () => {
      await Purchases.configure({ apiKey });
      rcReady = true;
    });
  }
  async function isPremium() {
    if (!rcReady) return null;
    return safe(async () => {
      const { customerInfo } = await Purchases.getCustomerInfo();
      return !!customerInfo.entitlements.active[config_default.revenuecat.entitlement];
    }, null);
  }
  async function getPrice() {
    if (!rcReady) return null;
    return safe(async () => {
      const offerings = await Purchases.getOfferings();
      const pkg = offerings.current && offerings.current.availablePackages[0];
      return pkg ? pkg.product.priceString : null;
    }, null);
  }
  async function buyPremium() {
    if (!rcReady) return "unavailable";
    try {
      const offerings = await Purchases.getOfferings();
      const pkg = offerings.current && offerings.current.availablePackages[0];
      if (!pkg) return "unavailable";
      const { customerInfo } = await Purchases.purchasePackage({ aPackage: pkg });
      return customerInfo.entitlements.active[config_default.revenuecat.entitlement] ? "ok" : "error";
    } catch (e) {
      return e && (e.userCancelled || e.code === "1" || /cancel/i.test(e.message || "")) ? "cancel" : "error";
    }
  }
  async function restorePremium() {
    if (!rcReady) return "unavailable";
    return safe(async () => {
      const { customerInfo } = await Purchases.restorePurchases();
      return customerInfo.entitlements.active[config_default.revenuecat.entitlement] ? "ok" : "none";
    }, "error");
  }
  async function openLink(url) {
    if (!url) return false;
    if (!isNative) {
      window.open(url, "_blank", "noopener");
      return true;
    }
    return safe(async () => {
      await AppLauncher.openUrl({ url });
      return true;
    }, false);
  }
  async function manageSubscription() {
    let url = null;
    if (rcReady) url = await safe(async () => (await Purchases.getCustomerInfo()).customerInfo.managementURL, null);
    if (!url) {
      url = platform === "ios" ? "https://apps.apple.com/account/subscriptions" : `https://play.google.com/store/account/subscriptions?package=${encodeURIComponent(config_default.appId)}`;
    }
    return openLink(url);
  }
  var setBannerH = (h) => {
    try {
      document.body.style.setProperty("--banner-h", Math.max(0, Math.round(h || 0)) + "px");
    } catch (e) {
    }
  };
  var bannerEvents = false;
  function wireBannerEvents() {
    if (bannerEvents) return;
    bannerEvents = true;
    safe(() => AdMob.addListener(BannerAdPluginEvents.SizeChanged, (s) => {
      if (bannerShown) setBannerH(s && s.height);
    }));
    safe(() => AdMob.addListener(BannerAdPluginEvents.FailedToLoad, async () => {
      setBannerH(0);
      await safe(() => AdMob.removeBanner());
      bannerShown = false;
    }));
  }
  async function showBanner() {
    return;
    if (!adsReady || bannerShown || !ids.banner) return false;
    wireBannerEvents();
    const ok = await safe(async () => {
      await AdMob.showBanner({ adId: ids.banner, adSize: BannerAdSize.ADAPTIVE_BANNER, position: BannerAdPosition.BOTTOM_CENTER, margin: 0, isTesting: config_default.ads.testMode });
      return true;
    }, false);
    bannerShown = ok;
    return ok;
  }
  async function hideBanner() {
    if (!bannerShown) return;
    setBannerH(0);
    await safe(() => AdMob.removeBanner());
    bannerShown = false;
  }
  async function showPrivacyOptions() {
    if (!isNative) return false;
    if (!adsStarted) await initAds();
    return safe(async () => {
      await AdMob.showPrivacyOptionsForm();
      return true;
    }, false);
  }
  async function enableAds() {
    await initAds();
  }
  async function track(name, params) {
    if (!isNative) return;
    await safe(async () => {
      await FirebaseAnalytics.logEvent({ name, params: params || {} });
    });
  }
  var ready = (async () => {
    await initScreen();
    await initPurchases();
    const premium = await isPremium();
    if (premium !== true) await initAds();
  })();
  var LIVE_URL = "https://lamma-game.com/app/live.json";
  var verNum = (v) => String(v || "0").split(".").map((x) => parseInt(x, 10) || 0).reduce((a, x, i) => a + x / Math.pow(1e3, i), 0);
  /* التحديث الداخلي: appReady يثبّت النسخة الحالية، والواجهة (up.js) تقرر متى تعرض التحديث */
  var okR, okP = new Promise((r) => okR = r);
  async function appReady() {
    if (!isNative) return;
    await safe(() => CapacitorUpdater.notifyAppReady());
    okR();
  }
  var upCap = (p, ms) => Promise.race([p, new Promise((r, x) => setTimeout(() => x(new Error("timeout")), ms))]);
  var upErr = (r, v, e) => track("live_update", { result: r, v: String(v), err: String(e && e.message || e || "").slice(0, 90) });
  /* يرجع معلومات النسخة الأجدد، أو null */
  async function updateCheck() {
    if (!isNative) return null;
    try {
      const j = await upCap(fetch(LIVE_URL + "?t=" + Date.now(), { cache: "no-store" }).then((r) => r.ok ? r.json() : null), 8e3);
      const mine = +(window.LAMMA_WEB_V || 0), v = +(j && j.v) || 0;
      if (!v || v <= mine || !j.checksum || !/^https:\/\/lamma-game\.com\//.test(j.url || "")) return null;
      const cur = await upCap(CapacitorUpdater.current(), 4e3);
      const nat = cur && cur.native || "0";
      if (j.min && verNum(nat) < verNum(j.min)) return null;
      if (j.max && verNum(nat) > verNum(j.max)) return null;
      if (cur && cur.bundle && String(cur.bundle.version) === String(v)) return null;
      return { v, url: j.url, checksum: j.checksum, size: +j.size || 0 };
    } catch (e) {
      return null;
    }
  }
  var upJob = null;
  /* تحميل واحد بنفس الوقت. onP = النسبة. إذا وگف 45 ثانية بدون تقدم نعتبره فشل */
  function updateGet(inf, onP) {
    if (upJob) {
      upJob.p = onP || upJob.p;
      return upJob.job;
    }
    const J = upJob = { p: onP, job: null };
    J.job = (async () => {
      let h = null, iv = 0, last = Date.now();
      try {
        const list = await safe(() => CapacitorUpdater.list(), { bundles: [] });
        const b = (list && list.bundles || []).find((x) => String(x.version) === String(inf.v) && (x.status === "success" || x.status === "pending"));
        if (b) return b;
        h = await safe(() => CapacitorUpdater.addListener("download", (e) => {
          last = Date.now();
          J.p && J.p(e && e.percent);
        }), null);
        const stall = new Promise((r, x) => iv = setInterval(() => Date.now() - last > 45e3 && x(new Error("stalled")), 1e3));
        const n = await Promise.race([CapacitorUpdater.download({ url: inf.url, version: String(inf.v), checksum: inf.checksum }), stall]);
        track("live_update", { result: "downloaded", v: String(inf.v) });
        return n;
      } catch (e) {
        upErr("download_failed", inf.v, e);
        return null;
      } finally {
        clearInterval(iv);
        h && safe(() => h.remove());
        upJob = null;
      }
    })();
    return J.job;
  }
  /* يشغّل النسخة المحمّلة فوراً. إذا نجح الصفحة تتبدل */
  async function updateApply(inf, b) {
    try {
      /* النسخة الحالية لازم تنثبت قبل التبديل، حتى إذا الجديدة خربانة نرجع لها */
      await Promise.race([okP, new Promise((r) => setTimeout(r, 5e3))]);
      await upCap(CapacitorUpdater.set({ id: b.id }), 25e3);
      await new Promise((r) => setTimeout(r, 8e3));
    } catch (e) {
      upErr("set_failed", inf.v, e);
    }
    return false;
  }
  /* بالخلفية: ينحط للمرة الجاية */
  async function updateBg(inf) {
    const b = await updateGet(inf, null);
    if (b && b.id) await safe(() => CapacitorUpdater.next({ id: b.id }));
  }
  var pushOK = () => isNative && Capacitor.isPluginAvailable("FirebaseMessaging");
  async function pushState() {
    if (!pushOK()) return "na";
    try {
      return (await FirebaseMessaging.checkPermissions()).receive;
    } catch (e) {
      return "na";
    }
  }
  async function pushTopics(lang) {
    const mine = lang === "en" ? "en" : "ar", other = mine === "en" ? "ar" : "en";
    try {
      await FirebaseMessaging.getToken();
    } catch (e) {
    }
    for (const t of ["all", mine]) {
      try {
        await FirebaseMessaging.subscribeToTopic({ topic: t });
      } catch (e) {
      }
    }
    try {
      await FirebaseMessaging.unsubscribeFromTopic({ topic: other });
    } catch (e) {
    }
  }
  async function pushAsk(lang) {
    if (!pushOK()) return false;
    try {
      const r = await FirebaseMessaging.requestPermissions();
      track("push_permission", { result: r.receive });
      if (r.receive === "granted") {
        await pushTopics(lang);
        return true;
      }
    } catch (e) {
    }
    return false;
  }
  async function pushInit(lang) {
    if (await pushState() !== "granted") return;
    await pushTopics(lang);
    try {
      FirebaseMessaging.addListener("notificationActionPerformed", () => track("push_open", {}));
    } catch (e) {
    }
  }
  var srOK = () => isNative && Capacitor.isPluginAvailable("SpeechRecognition");
  var srL = [];
  async function srClean() {
    for (const h of srL) {
      try {
        await h.remove();
      } catch (e) {
      }
    }
    srL = [];
  }
  async function srStart(lang, onAlts, onEnd) {
    if (!srOK()) throw new Error("unavailable");
    let p = await SpeechRecognition2.checkPermissions();
    if (p.speechRecognition !== "granted") p = await SpeechRecognition2.requestPermissions();
    if (p.speechRecognition !== "granted") throw new Error("permission denied");
    await srClean();
    try {
      await SpeechRecognition2.stop();
    } catch (e) {
    }
    srL.push(await SpeechRecognition2.addListener("partialResults", (d) => {
      try {
        onAlts(d && d.matches || []);
      } catch (e) {
      }
    }));
    srL.push(await SpeechRecognition2.addListener("listeningState", (d) => {
      if (d && d.status === "stopped") {
        srClean();
        try {
          onEnd && onEnd();
        } catch (e) {
        }
      }
    }));
    await SpeechRecognition2.start({ language: lang || "ar-SA", maxResults: 5, partialResults: true, popup: false });
  }
  async function srStop() {
    try {
      await SpeechRecognition2.stop();
    } catch (e) {
    }
  }
  /* رقم ثابت للجهاز لحفظ رصيد الدينار. الأندرويد يحتاج إضافة LammaDevice (نسخة متجر)، وبدونها يرجع فارغ */
  var LammaDevice = registerPlugin("LammaDevice");
  async function deviceId() {
    if (platform === "ios") return (await CapacitorUpdater.getDeviceId()).deviceId || "";
    if (platform === "android" && Capacitor.isPluginAvailable("LammaDevice")) return (await LammaDevice.getId()).id || "";
    return "";
  }
  window.LammaNative = { deviceId, trackPending, trackAsk, preloadInterstitial: () => prepareInterstitial(), interstitialReady: interstitialReadyNow, sr: { ok: srOK, start: srStart, stop: srStop }, v16: true, prepareReward, warmReward, rewardAd, rewardCode: () => RW.code, rewardWhy, rewardReady: rwFresh, rewardAvailable: !!ids.reward, launchUrl, appReady, updateCheck, updateGet, updateApply, updateBg, pushState, pushAsk, pushInit, isNative, platform, iapEnabled, ready, enableAds, showPrivacyOptions, get privacyOptionsRequired() {
    return privacyOptionsRequired;
  }, isPremium, getPrice, buyPremium, restorePremium, manageSubscription, openLink, showBanner, hideBanner, showEndAd, preloadEndAd, showInterstitial, track, config: config_default };
})();
/*! Bundled license information:

@capacitor/core/dist/index.js:
  (*! Capacitor: https://capacitorjs.com/ - MIT License *)
*/
