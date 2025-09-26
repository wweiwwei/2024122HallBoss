'use strict';
const _0x170b = [
    'qnzOW',
    'index_low_',
    'node',
    'show',
    '?port=',
    ':focusNode',
    '314588mewkgm',
    'Cocos\x20Insp',
    'FSYmS',
    'ector',
    'EQXmS',
    '1ibwPBP',
    'ready-to-s',
    'file://',
    'isteners',
    'cvkkF',
    'gHSTk',
    'sendToAll',
    'setMenu',
    'GSrmW',
    'tbowv',
    'bind',
    'mainPreloa',
    'select',
    'aScript',
    'Ipc',
    'cHKZa',
    '808229TJAwfW',
    'd.js',
    '#2e2c29',
    'tryShowWin',
    'de(',
    'yObNP',
    '1YaAIyU',
    'removeAllL',
    '378772uFpcOZ',
    'exports',
    'yNRnW',
    'focusNode',
    '926413HXiFxo',
    'tml',
    'Selection',
    '&mode=',
    'ver',
    'assets:hin',
    'asset',
    'executeJav',
    'electron.h',
    'electron',
    'closed',
    'json',
    'v.switchMo',
    'versions',
    'error',
    'MRBNu',
    './package.',
    '56204tbpZFR',
    'webContent',
    ':focusAsse',
    'name',
    'showWindow',
    'path',
    'loadURL',
    'join',
    'previewPor',
    'process',
    'focusAsset',
    'jVnqE',
    '2pXLmGT',
    'index.html',
    'dow',
    'how',
    'OQqll',
    '50306DCFUKa',
    '678935oZjUzv',
    'eaFNN',
    'split',
    'PreviewSer'
];
const _0x42777f = _0x9b1f;
(function (_0x1f3153, _0x430114) {
    const _0x509bfa = _0x9b1f;
    while (!![]) {
        try {
            const _0x3ab7c3 = parseInt(_0x509bfa(0xf9)) + -parseInt(_0x509bfa(0xee)) + parseInt(_0x509bfa(0xc8)) * parseInt(_0x509bfa(0xe9)) + -parseInt(_0x509bfa(0xc0)) * parseInt(_0x509bfa(0xfe)) + -parseInt(_0x509bfa(0xef)) + parseInt(_0x509bfa(0xc6)) * -parseInt(_0x509bfa(0xdd)) + parseInt(_0x509bfa(0xcc));
            if (_0x3ab7c3 === _0x430114)
                break;
            else
                _0x1f3153['push'](_0x1f3153['shift']());
        } catch (_0x1e8d01) {
            _0x1f3153['push'](_0x1f3153['shift']());
        }
    }
}(_0x170b, -0x4f931 + -0xe * 0x1e04 + 0xccaf0));
const {BrowserWindow, app, remote, ipcMain} = require(_0x42777f(0xd5)), path = require(_0x42777f(0xe2)), pcs = require(_0x42777f(0xe6)), folder = '', devTools = ![];
let win, mode = -0xed5 + -0x11b * -0x11 + 0x3 * -0x152, unloaded = ![];
const PKG_NAME = require(_0x42777f(0xdc) + _0x42777f(0xd7))[_0x42777f(0xe0)];
function _0x9b1f(_0x3f7e1e, _0x4806ff) {
    _0x3f7e1e = _0x3f7e1e - (0xc76 + -0x2329 + -0x176d * -0x1);
    let _0x633bed = _0x170b[_0x3f7e1e];
    return _0x633bed;
}
module[_0x42777f(0xc9)] = {
    'load'() {
        const _0x431139 = _0x42777f;
        ipcMain['on'](PKG_NAME + _0x431139(0xf8), this[_0x431139(0xcb)][_0x431139(0xba)](this)), ipcMain['on'](PKG_NAME + (_0x431139(0xdf) + 't'), this[_0x431139(0xe7)][_0x431139(0xba)](this));
    },
    'unload'() {
        const _0x480567 = _0x42777f;
        unloaded = !![], ipcMain[_0x480567(0xc7) + _0x480567(0x101)](PKG_NAME + _0x480567(0xf8)), ipcMain[_0x480567(0xc7) + _0x480567(0x101)](PKG_NAME + (_0x480567(0xdf) + 't'));
    },
    'focusNode'(_0x5e9cf5, _0x5ca80b) {
        const _0x3bf322 = _0x42777f, _0x29674b = { 'cvkkF': _0x3bf322(0xf5) };
        Editor[_0x3bf322(0xce)][_0x3bf322(0xbc)](_0x29674b[_0x3bf322(0x102)], _0x5ca80b);
    },
    'focusAsset'(_0x5a0ba0, _0x15d5b4) {
        const _0x388cc0 = _0x42777f, _0xdcec52 = {
                'qnzOW': _0x388cc0(0xd1) + 't',
                'eaFNN': _0x388cc0(0xd2)
            };
        Editor[_0x388cc0(0xbe)][_0x388cc0(0x104)](_0xdcec52[_0x388cc0(0xf3)], _0x15d5b4), Editor[_0x388cc0(0xce)][_0x388cc0(0xbc)](_0xdcec52[_0x388cc0(0xf0)], _0x15d5b4);
    },
    'showWindow'() {
        const _0x3b9e38 = _0x42777f, _0x48451f = {
                'jVnqE': _0x3b9e38(0xfa) + _0x3b9e38(0xfc),
                'OQqll': _0x3b9e38(0xc2),
                'MRBNu': _0x3b9e38(0xff) + _0x3b9e38(0xec),
                'yNRnW': _0x3b9e38(0xd6),
                'cHKZa': function (_0x1d37e4, _0x9e30b) {
                    return _0x1d37e4 >= _0x9e30b;
                },
                'EQXmS': function (_0x2e6259, _0x220f62) {
                    return _0x2e6259 + _0x220f62;
                },
                'tbowv': function (_0x34d77a, _0x30a640) {
                    return _0x34d77a + _0x30a640;
                },
                'GSrmW': function (_0x308f5d, _0x527438) {
                    return _0x308f5d + _0x527438;
                },
                'yObNP': function (_0x38a150, _0x274370) {
                    return _0x38a150 + _0x274370;
                },
                'FSYmS': _0x3b9e38(0xf7),
                'gHSTk': _0x3b9e38(0xcf)
            };
        if (win) {
            win[_0x3b9e38(0xf6)](), win[_0x3b9e38(0xde) + 's'][_0x3b9e38(0xd3) + _0x3b9e38(0xbd)](_0x3b9e38(0xd8) + _0x3b9e38(0xc4) + mode + ')');
            return;
        }
        win = new BrowserWindow({
            'minWidth': 0x36e,
            'minHeight': 0x258,
            'width': 0x36e,
            'height': 0x258,
            'title': _0x48451f[_0x3b9e38(0xe8)],
            'backgroundColor': _0x48451f[_0x3b9e38(0xed)],
            'useContentSize': ![],
            'webPreferences': {
                'enablePreferredSizeMode': !![],
                'preferredSizeMode': !![],
                'webviewTag': !![],
                'nodeIntegration': !![],
                'enableRemoteModule': !![],
                'devTools': devTools,
                'preload': path[_0x3b9e38(0xe4)](__dirname, folder + (_0x3b9e38(0xbb) + _0x3b9e38(0xc1)))
            }
        }), win[_0x3b9e38(0x105)](null), win['on'](_0x48451f[_0x3b9e38(0xdb)], () => win[_0x3b9e38(0xf6)]()), win['on'](_0x48451f[_0x3b9e38(0xca)], () => {
            win = null;
        });
        let _0x2a3483 = folder + (_0x3b9e38(0xf4) + _0x3b9e38(0xd4) + _0x3b9e38(0xcd));
        _0x48451f[_0x3b9e38(0xbf)](process[_0x3b9e38(0xd9)][_0x3b9e38(0xd5)][_0x3b9e38(0xf1)]('.')[0x2 * -0x48b + -0x11f8 + 0x1b0e], -0x29 * -0xe9 + 0x1 * -0x266e + 0x122) && (_0x2a3483 = folder + _0x3b9e38(0xea));
        let _0x552bdc = path[_0x3b9e38(0xe4)](__dirname, _0x48451f[_0x3b9e38(0xfd)](_0x48451f[_0x3b9e38(0x107)](_0x48451f[_0x3b9e38(0x106)](_0x48451f[_0x3b9e38(0xc5)](_0x2a3483, _0x48451f[_0x3b9e38(0xfb)]), Editor[_0x3b9e38(0xf2) + _0x3b9e38(0xd0)][_0x3b9e38(0xe5) + 't']), _0x48451f[_0x3b9e38(0x103)]), mode));
        win[_0x3b9e38(0xe3)](_0x3b9e38(0x100) + _0x552bdc);
    },
    'tryShowWindow'(_0xb6b7b8) {
        const _0xc47f3 = _0x42777f;
        mode = _0xb6b7b8;
        try {
            this[_0xc47f3(0xe1)]();
        } catch (_0x20d7a4) {
            Editor[_0xc47f3(0xda)](_0x20d7a4);
        }
    },
    'messages': {
        'previewMode'() {
            const _0x251010 = _0x42777f;
            if (unloaded)
                return;
            this[_0x251010(0xc3) + _0x251010(0xeb)](-0x887 + 0x264f + 0x8 * -0x3b9);
        },
        'buildMode'() {
            const _0x143fa5 = _0x42777f;
            if (unloaded)
                return;
            this[_0x143fa5(0xc3) + _0x143fa5(0xeb)](-0x1 * 0x12da + 0x16fa + -0x41f);
        }
    }
};