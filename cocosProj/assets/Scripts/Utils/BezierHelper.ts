export default class BezierHelper {
    static bezierCurve(p0:cc.Vec2, p1:cc.Vec2, p2:cc.Vec2, t:number):cc.Vec2{
        let result = cc.v2();
        let t1 = 1 - t;
        let t2 = t1 * t1;
        result.x = t2 * p0.x + 2 * t * t1 * p1.x + t * t * p2.x;
        result.y = t2 * p0.y + 2 * t * t1 * p1.y + t * t * p2.y;
        return result;
    }
}