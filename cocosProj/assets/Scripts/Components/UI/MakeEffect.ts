import GameDef from "../../Config/GameDef";
import GameDataManager from "../../DataManager/GameDataManager";
import BezierHelper from "../../Utils/BezierHelper";
import Loader from "../../Utils/Loader";

const { ccclass, property } = cc._decorator; // 从 cc._decorator 命名空间中引入 ccclass 和 property 两个装饰器
@ccclass // 使用装饰器声明 CCClass
export default class MakeEffect extends cc.Component {

    init(originWorldPos: cc.Vec2, type: number, finalWorldPososition: cc.Vec2, cb?: Function) {
        // type，0是金币，1是钻石，2是奖杯，此外为物品ID
        let originPos = this.node.convertToNodeSpaceAR(originWorldPos);
        let finalPos = this.node.convertToNodeSpaceAR(finalWorldPososition);

        let node = new cc.Node();
        let spr = node.addComponent(cc.Sprite);
        const tbl = GameDataManager.s_instance.getConfigPool().getMaterialTblById(type);
        Loader.loadMaterialImg(tbl.Image, (img: cc.SpriteFrame) => {
            spr.spriteFrame = img;
        })
        node.parent = this.node;

        let comp = node.addComponent(FlyComp);
        let midPos = cc.v2(finalPos.x, finalPos.y + GameDef.makeEffet.highOffset);
        comp.init(originPos, midPos, finalPos);
        this.scheduleOnce(() => {
            if (cb) {
                cb();
            }
            this.node.destroy();
        }, GameDef.makeEffet.totalTime + 0.02);
    }

}

const easing: { [type: string]: Function } = {
    constant: function () { return 0; },
    linear: function (k) { return k; },
    quadIn: function (k) { return k * k; },
    quadOut: function (k) { return k * (2 - k); },
    quadInOut: function (k) {
        if ((k *= 2) < 1) {
            return 0.5 * k * k;
        }
        return -0.5 * (--k * (k - 2) - 1);
    },
    cubicIn: function (k) { return k * k * k; },
    cubicOut: function (k) { return --k * k * k + 1; },
    cubicInOut: function (k) {
        if ((k *= 2) < 1) {
            return 0.5 * k * k * k;
        }
        return 0.5 * ((k -= 2) * k * k + 2);
    },
    quartIn: function (k) { return k * k * k * k; },
    quartOut: function (k) { return 1 - (--k * k * k * k); },
    quartInOut: function (k) {
        if ((k *= 2) < 1) {
            return 0.5 * k * k * k * k;
        }
        return -0.5 * ((k -= 2) * k * k * k - 2);
    },
    quintIn: function (k) { return k * k * k * k * k; },
    quintOut: function (k) { return --k * k * k * k * k + 1; },
    quintInOut: function (k) {
        if ((k *= 2) < 1) {
            return 0.5 * k * k * k * k * k;
        }
        return 0.5 * ((k -= 2) * k * k * k * k + 2);
    },
    sineIn: function (k) { return 1 - Math.cos(k * Math.PI / 2); },
    sineOut: function (k) { return Math.sin(k * Math.PI / 2); },
    sineInOut: function (k) { return 0.5 * (1 - Math.cos(Math.PI * k)); },
    expoIn: function (k) { return k === 0 ? 0 : Math.pow(1024, k - 1); },
    expoOut: function (k) { return k === 1 ? 1 : 1 - Math.pow(2, -10 * k); },
    expoInOut: function (k) {
        if (k === 0) {
            return 0;
        }
        if (k === 1) {
            return 1;
        }
        if ((k *= 2) < 1) {
            return 0.5 * Math.pow(1024, k - 1);
        }
        return 0.5 * (-Math.pow(2, -10 * (k - 1)) + 2);
    },
    circIn: function (k) { return 1 - Math.sqrt(1 - k * k); },
    circOut: function (k) { return Math.sqrt(1 - (--k * k)); },
    circInOut: function (k) {
        if ((k *= 2) < 1) {
            return -0.5 * (Math.sqrt(1 - k * k) - 1);
        }
        return 0.5 * (Math.sqrt(1 - (k -= 2) * k) + 1);
    },
    elasticIn: function (k) {
        var s, a = 0.1, p = 0.4;
        if (k === 0) {
            return 0;
        }
        if (k === 1) {
            return 1;
        }
        if (!a || a < 1) {
            a = 1;
            s = p / 4;
        }
        else {
            s = p * Math.asin(1 / a) / (2 * Math.PI);
        }
        return -(a * Math.pow(2, 10 * (k -= 1)) * Math.sin((k - s) * (2 * Math.PI) / p));
    },
    elasticOut: function (k) {
        var s, a = 0.1, p = 0.4;
        if (k === 0) {
            return 0;
        }
        if (k === 1) {
            return 1;
        }
        if (!a || a < 1) {
            a = 1;
            s = p / 4;
        }
        else {
            s = p * Math.asin(1 / a) / (2 * Math.PI);
        }
        return (a * Math.pow(2, -10 * k) * Math.sin((k - s) * (2 * Math.PI) / p) + 1);
    },
    elasticInOut: function (k) {
        var s, a = 0.1, p = 0.4;
        if (k === 0) {
            return 0;
        }
        if (k === 1) {
            return 1;
        }
        if (!a || a < 1) {
            a = 1;
            s = p / 4;
        }
        else {
            s = p * Math.asin(1 / a) / (2 * Math.PI);
        }
        if ((k *= 2) < 1) {
            return -0.5 *
                (a * Math.pow(2, 10 * (k -= 1)) * Math.sin((k - s) * (2 * Math.PI) / p));
        }
        return a * Math.pow(2, -10 * (k -= 1)) * Math.sin((k - s) * (2 * Math.PI) / p) * 0.5 + 1;
    },
    backIn: function (k) {
        var s = 1.70158;
        return k * k * ((s + 1) * k - s);
    },
    backOut: function (k) {
        var s = 1.70158;
        return --k * k * ((s + 1) * k + s) + 1;
    },
    backInOut: function (k) {
        var s = 1.70158 * 1.525;
        if ((k *= 2) < 1) {
            return 0.5 * (k * k * ((s + 1) * k - s));
        }
        return 0.5 * ((k -= 2) * k * ((s + 1) * k + s) + 2);
    },
    bounceIn: function (k) {
        return 1 - easing.bounceOut(1 - k);
    },
    bounceOut: function (k) {
        if (k < (1 / 2.75)) {
            return 7.5625 * k * k;
        }
        else if (k < (2 / 2.75)) {
            return 7.5625 * (k -= (1.5 / 2.75)) * k + 0.75;
        }
        else if (k < (2.5 / 2.75)) {
            return 7.5625 * (k -= (2.25 / 2.75)) * k + 0.9375;
        }
        else {
            return 7.5625 * (k -= (2.625 / 2.75)) * k + 0.984375;
        }
    },
    bounceInOut: function (k) {
        if (k < 0.5) {
            return easing.bounceIn(k * 2) * 0.5;
        }
        return easing.bounceOut(k * 2 - 1) * 0.5 + 0.5;
    },
    smooth: function (t) {
        if (t <= 0) {
            return 0;
        }
        if (t >= 1) {
            return 1;
        }
        return t * t * (3 - 2 * t);
    },
    fade: function (t) {
        if (t <= 0) {
            return 0;
        }
        if (t >= 1) {
            return 1;
        }
        return t * t * t * (t * (t * 6 - 15) + 10);
    },
};

function _makeOutIn(fnIn, fnOut) {
    return function (k) {
        if (k < 0.5) {
            return fnOut(k * 2) / 2;
        }
        return fnIn(2 * k - 1) / 2 + 0.5;
    };
}
easing.quadOutIn = _makeOutIn(easing.quadIn, easing.quadOut);
easing.cubicOutIn = _makeOutIn(easing.cubicIn, easing.cubicOut);
easing.quartOutIn = _makeOutIn(easing.quartIn, easing.quartOut);
easing.quintOutIn = _makeOutIn(easing.quintIn, easing.quintOut);
easing.sineOutIn = _makeOutIn(easing.sineIn, easing.sineOut);
easing.expoOutIn = _makeOutIn(easing.expoIn, easing.expoOut);
easing.circOutIn = _makeOutIn(easing.circIn, easing.circOut);
easing.backOutIn = _makeOutIn(easing.backIn, easing.backOut);
easing.bounceIn = function (k) { return 1 - easing.bounceOut(1 - k); };
easing.bounceInOut = function (k) {
    if (k < 0.5) {
        return easing.bounceIn(k * 2) * 0.5;
    }
    return easing.bounceOut(k * 2 - 1) * 0.5 + 0.5;
};
easing.bounceOutIn = _makeOutIn(easing.bounceIn, easing.bounceOut);


class FlyComp extends cc.Component {
    private p0: cc.Vec2;
    private p1: cc.Vec2;
    private p2: cc.Vec2;
    private totalTime: number = GameDef.makeEffet.totalTime;
    private timer: number = 0;

    init(p0, p1, p2) {
        this.p0 = p0;
        this.p1 = p1;
        this.p2 = p2;
        this.timer = 0;
    }

    update(dt) {
        this.timer += dt;
        if (this.timer > this.totalTime) this.timer = this.totalTime;
        const ratio = this.timer / this.totalTime;
        const finalRatio = easing[GameDef.makeEffet.easingType](ratio);
        this.node.setPosition(BezierHelper.bezierCurve(this.p0, this.p1, this.p2, finalRatio));
    }
}

