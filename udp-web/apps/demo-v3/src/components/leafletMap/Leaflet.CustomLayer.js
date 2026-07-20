/*!
 * Leaflet.CustomLayer.js v2.1.0
 *
 * Copyright (c) 2019-present Derek Li
 * Released under the MIT License - https://choosealicense.com/licenses/mit/
 *
 * https://github.com/iDerekLi/Leaflet.CustomLayer
 */
!function(t, e) {
    "object" == typeof exports && "undefined" != typeof module ? e(exports, require("leaflet")) : "function" == typeof define && define.amd ? define([ "exports", "leaflet" ], e) : e(((t = t || self).Leaflet = t.Leaflet || {},
    t.Leaflet.CustomLayer = {}), t.L);
}(this, function(t, e) {
    "use strict";
    var i = (e = e && e.hasOwnProperty("default") ? e["default"] : e).Layer.extend({
        options: {
            padding: 0,
            tolerance: 0,
            container: null,
            opacity: 1,
            visible: !0,
            zIndex: undefined,
            minZoom: 0,
            maxZoom: 18
        },
        initialize: function initialize(t) {
            e.setOptions(this, t),
            e.stamp(this), this._map = undefined, this._container = undefined, this._bounds = undefined,
            this._center = undefined, this._zoom = undefined, this._padding = undefined;
        },
        beforeAdd: function beforeAdd() {
            this._zoomVisible = !0;
        },
        getEvents: function getEvents() {
            var t = {
                viewreset: this._onLayerViewReset,
                zoom: this._onLayerZoom,
                moveend: this._onLayerMoveEnd,
                zoomend: this._onLayerZoomEnd
            };
            return this._zoomAnimated && (t.zoomanim = this._onLayerAnimZoom), t;
        },
        onAdd: function onAdd() {
            this.fire("layer-beforemount"),
            this._container || this._initContainer(), this.setOpacity(this.options.opacity),
            window.isNaN(this.options.zIndex) ? this._container.tagName === "CANVAS" ? this.setZIndex(100) : this._container.tagName === "svg" ? this.setZIndex(200) : this.setZIndex(100) : this.setZIndex(this.options.zIndex),
            this.getPane().appendChild(this._container), this._onZoomVisible(), this.fire("layer-mounted"),
            this._update();
        },
        onRemove: function onRemove() {
            this.fire("layer-beforedestroy"),
            this._destroyContainer(), this.fire("layer-destroyed");
        },
        _onLayerViewReset: function _onLayerViewReset() {
            this._reset();
        },
        _onLayerAnimZoom: function _onLayerAnimZoom(t) {
            this._updateTransform(t.center, t.zoom);
        },
        _onLayerZoom: function _onLayerZoom() {
            this._updateTransform(this._map.getCenter(), this._map.getZoom());
        },
        _onLayerZoomEnd: function _onLayerZoomEnd() {},
        _onLayerMoveEnd: function _onLayerMoveEnd() {
            this._isZoomVisible() ? this._update() : this._zoomHide();
        },
        _onZoomVisible: function _onZoomVisible() {
            this._isZoomVisible() ? this._zoomShow() : this._zoomHide();
        },
        _initContainer: function _initContainer() {
            var t = this._container = this.options.container;
            e.DomUtil.addClass(t, "leaflet-layer"), this._zoomAnimated && e.DomUtil.addClass(this._container, "leaflet-zoom-animated");
        },
        _destroyContainer: function _destroyContainer() {
            e.DomUtil.remove(this._container), delete this._container;
        },
        _isZoomVisible: function _isZoomVisible() {
            var t = this.options.minZoom, e = this.options.maxZoom, i = this._map.getZoom();
            return i >= t && i <= e;
        },
        _zoomShow: function _zoomShow() {
            this._zoomVisible || (this._zoomVisible = !0, this._map.off({
                zoomend: this._onZoomVisible
            }, this), this.options.visible && (this._map.on(this.getEvents(), this), this.getContainer().style.display = ""));
        },
        _zoomHide: function _zoomHide() {
            this._zoomVisible && (this._zoomVisible = !1, this._map.off(this.getEvents(), this),
            this._map.on({
                zoomend: this._onZoomVisible
            }, this), this.getContainer().style.display = "none");
        },
        _updateTransform: function _updateTransform(t, i) {
            var o = this._map.getZoomScale(i, this._zoom), n = e.DomUtil.getPosition(this._container), s = this._map.getSize().multiplyBy(.5 + this.options.padding), a = this._map.project(this._center, i), r = this._map.project(t, i).subtract(a), h = s.multiplyBy(-o).add(n).add(s).subtract(r);
            e.Browser.any3d ? e.DomUtil.setTransform(this._container, h, o) : e.DomUtil.setPosition(this._container, h);
        },
        _update: function _update() {
            if (!this._map._animatingZoom || !this._bounds) {
                this.__update();
                var t = this._bounds, i = this._container;
                e.DomUtil.setPosition(i, t.min), this.fire("layer-render");
            }
        },
        __update: function __update() {
            var t = this.options.padding, i = this._map.getSize(), o = this._map.containerPointToLayerPoint(i.multiplyBy(-t));
            this._padding = i.multiplyBy(t),
            this._bounds = new e.Bounds(o, o.add(i.multiplyBy(1 + 2 * t))), this._center = this._map.getCenter(),
            this._zoom = this._map.getZoom();
        },
        _reset: function _reset() {
            this._update(), this._updateTransform(this._center, this._zoom);
        },
        getContainer: function getContainer() {
            return this._container;
        },
        setContainer: function setContainer(t) {
            var e = this.getContainer(), i = e.parentNode;
            if (delete this._container, this.options.container = t, this._container || this._initContainer(),
            this.setOpacity(this.options.opacity), window.isNaN(this.options.zIndex)) switch (this._container.tagName) {
              case "CANVAS":
                this.setZIndex(100);
                break;
              case "svg":
                this.setZIndex(200);
                break;
              default:
                this.setZIndex(100);
            } else this.setZIndex(this.options.zIndex);
            return i ? i.replaceChild(t, e) : this.getPane().appendChild(t), this._update(), this;
        },
        getOpacity: function getOpacity() {
            return this.options.opacity;
        },
        setOpacity: function setOpacity(t) {
            return this.getContainer().style.opacity = this.options.opacity = 1 * t, this;
        },
        getZIndex: function getZIndex() {
            return this.options.zIndex;
        },
        setZIndex: function setZIndex(t) {
            return this.getContainer().style.zIndex = this.options.zIndex = 1 * t, this;
        },
        show: function show() {
            if (!this.options.visible) {
                if (this.options.visible = !0, this._isZoomVisible()) return this._map.on(this.getEvents(), this),
                this.getContainer().style.display = "", this._update(), this;
                this._zoomHide();
            }
        },
        hide: function hide() {
            if (this.options.visible) return this.options.visible = !1, this._zoomHide(), this._map.off(this.getEvents(), this),
            this.getContainer().style.display = "none", this;
        },
        setFullLayerBounds: function setFullLayerBounds() {
            var t = this.getContainer(), i = this._bounds.getSize(), o = this._padding;
            switch (t.tagName) {
              case "CANVAS":
                var n = e.Browser.retina ? 2 : 1;
                t.width = n * i.x, t.height = n * i.y, t.style.width = i.x + "px", t.style.height = i.y + "px";
                var s = t.getContext("2d");
                return e.Browser.retina && s.scale(n, n), s.translate(o.x, o.y), {
                    container: t,
                    ctx: s,
                    dpr: n
                };
              case "svg":
                return t.setAttribute("width", i.x), t.setAttribute("height", i.y), t.style.width = i.x + "px",
                t.style.height = i.y + "px", t.setAttribute("viewBox", "".concat(-o.x, " ").concat(-o.y, " ").concat(i.x, " ").concat(i.y)),
                { container: t };
              case "DIV":
                return t.style.boxSizing = "content-box", t.style.width = i.x - o.x + "px", t.style.height = i.y - o.y + "px",
                t.style.padding = "".concat(o.y, "px ").concat(o.x, "px"), { container: t };
              default:
                return t.setAttribute("width", i.x), t.setAttribute("height", i.y), t.style.width = i.x + "px",
                t.style.height = i.y + "px", { container: t };
            }
        }
    });
    function customLayer(t) {
        return e.customLayer ? new i(t) : null;
    }
    e.CustomLayer = i, e.customLayer = customLayer, t.CustomLayer = i, t.customLayer = customLayer,
    t["default"] = customLayer, Object.defineProperty(t, "__esModule", { value: !0 });
});
