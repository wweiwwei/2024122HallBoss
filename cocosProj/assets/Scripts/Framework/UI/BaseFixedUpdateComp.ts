import BaseComp from "./BaseComp";

export default class BaseFixedUpdateComp extends BaseComp {

    private _fixedUpdateInterval = 1 / 60;
    private _fixedUpdateTotal: number = 0;
    private _updateTotal: number = 0;
    protected fixedUpdate() { }

    /**
     * @deprecated 使用fixedUpdate和afterFixedUpdate代替
     */
    protected update(dt: number) {
        this._updateTotal += dt;
        while (this._updateTotal - this._fixedUpdateTotal >= this._fixedUpdateInterval) {
            this._fixedUpdateTotal += this._fixedUpdateInterval;
            this.fixedUpdate();
        }
        this.afterFixedUpdate()
    }

    protected afterFixedUpdate() { }
}