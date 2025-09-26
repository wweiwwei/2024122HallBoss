const _0x5da2 = [
    'writeFileS',
    '492247ZEDLPP',
    '92676clFkit',
    'onfig.json',
    'DyCVm',
    'nspector-c',
    '14785UNeQgq',
    '1498182LbAcQd',
    '2773ACnhXs',
    'config.jso',
    '550124OwLpyt',
    '1813342KCdDEQ',
    'readConfig',
    '1BZhUJk',
    '4ZMwIKb',
    'path',
    'join',
    'ync',
    'cVgIB',
    '113ARLdFw',
    'readFileSy',
    'parse',
    '../cocos-i',
    'stringify',
    'saveConfig',
    '7jfADDH',
    'existsSync',
    'utf-8'
];
const _0xb7c910 = _0x1317;
function _0x1317(_0x4f00d6, _0x6ca3c8) {
    _0x4f00d6 = _0x4f00d6 - (-0x88 * 0x23 + 0x1 * -0x234f + -0x10f * -0x34);
    let _0x36a52d = _0x5da2[_0x4f00d6];
    return _0x36a52d;
}
(function (_0x22e50c, _0x42dcf9) {
    const _0x1f8a00 = _0x1317;
    while (!![]) {
        try {
            const _0x4f20e5 = parseInt(_0x1f8a00(0x125)) + parseInt(_0x1f8a00(0x129)) + -parseInt(_0x1f8a00(0x140)) * parseInt(_0x1f8a00(0x131)) + -parseInt(_0x1f8a00(0x12c)) * -parseInt(_0x1f8a00(0x13c)) + -parseInt(_0x1f8a00(0x126)) * parseInt(_0x1f8a00(0x137)) + parseInt(_0x1f8a00(0x13b)) * -parseInt(_0x1f8a00(0x12b)) + -parseInt(_0x1f8a00(0x128));
            if (_0x4f20e5 === _0x42dcf9)
                break;
            else
                _0x22e50c['push'](_0x22e50c['shift']());
        } catch (_0x2c0ffb) {
            _0x22e50c['push'](_0x22e50c['shift']());
        }
    }
}(_0x5da2, -0xb1413 + -0x6c41 + 0x19fe41));
let fs = require('fs'), path = require(_0xb7c910(0x12d)), _configPath = path[_0xb7c910(0x12e)](__dirname, _0xb7c910(0x127) + 'n'), __parentConfig = path[_0xb7c910(0x12e)](__dirname, _0xb7c910(0x134) + _0xb7c910(0x13f) + _0xb7c910(0x13d));
global[_0xb7c910(0x12a)] = () => {
    const _0x2276ed = _0xb7c910, _0x62573f = { 'DyCVm': _0x2276ed(0x139) };
    let _0x1b86df = '';
    return fs[_0x2276ed(0x138)](__parentConfig) ? _0x1b86df = fs[_0x2276ed(0x132) + 'nc'](__parentConfig, { 'encoding': _0x62573f[_0x2276ed(0x13e)] }) : _0x1b86df = fs[_0x2276ed(0x132) + 'nc'](_configPath, { 'encoding': _0x62573f[_0x2276ed(0x13e)] }), JSON[_0x2276ed(0x133)](_0x1b86df);
}, global[_0xb7c910(0x136)] = _0x41c406 => {
    const _0x44984c = _0xb7c910, _0x4deaf6 = { 'cVgIB': _0x44984c(0x139) };
    let _0x63c25e = JSON[_0x44984c(0x135)](_0x41c406);
    fs[_0x44984c(0x13a) + _0x44984c(0x12f)](__parentConfig, _0x63c25e, { 'encoding': _0x4deaf6[_0x44984c(0x130)] });
};