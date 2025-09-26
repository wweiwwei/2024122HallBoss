import {CISAppConfig} from './CISFrameworkCocosAPI';
export var http = function () {
    'use strict';

    var httpPost = function (_url:string, _header:{} = null, _data:{}, _async:boolean, _success:(val:string) => void, _error:(val:string) => void, _timeout:number = 30){
        var cisHeader = getHeader()
        if(_header != null)
        {
            cisHeader  = Object.assign(_header,cisHeader)
        }
        let options = {url:_url, header:cisHeader,data:_data, async:_async, success:_success, error:_error, timeout:_timeout, type:"post", contentType:"json"};
        http.post(options);
    };

    var httpGet = function (_url:string, _header:{}, _data:{}, _async:boolean, _success:(val:string) => void, _error:(val:string) => void, _timeout:number = 30){
        var cisHeader = getHeader()
        if(_header != null)
        {
            cisHeader  = Object.assign(_header,cisHeader)
        }
        let options = {url:_url, header:cisHeader, data:_data, async:_async, success:_success, error:_error, timeout:_timeout, type:"get", contentType:"json"};
        http.post(options);
    };

    var get = function (options) {
        if (!options.url) throw "url is not defined";
        request(options);
    };

    var post = function (options) {
        if (!options.url) throw "url is not defined";
        request(options);
    };

    return {
        get: get,
        post: post,
        httpPost: httpPost,
        httpGet: httpGet
    }

    function request(options) {
        var _xhr = new XMLHttpRequest();
        if (options.setTimeout) {
            _xhr.timeout = options.setTimeout;
        }
        else _xhr.timeout = 18e4;

        var _async = true;
        if (typeof options.async == "boolean") {
            _async = options.async;
            if (_async == false) _xhr.timeout = 0;
        }

        var _sendstr = formRequestData(options.data);
        if (options.type == "get") {
            if (_sendstr) options.url = options.url + "?" + _sendstr;
        }
        else if(options.type == "post"){
            _sendstr = JSON.stringify(options.data);
        }

        _xhr.open(options.type, options.url, _async);
        let contentStr = "application/json;";
        if(options.contentType == "octet-stream")
            contentStr = "application/octet-stream;";

        _xhr.setRequestHeader("Content-Type", contentStr);
        if (options.header) {
            var _header = options.header;
            for (var i in _header) {
                _xhr.setRequestHeader(i, _header[i]);
            }
        }

        if (typeof options.beforeSend == "function") options.beforeSend(_xhr);

        _xhr.onload = function (result) {
            if (this.responseText) {
                if (this.status == 200) {
                    try {
                        var _data = JSON.parse(this.responseText);
                        if (typeof options.success == "function") options.success(_data);
                    } catch (e) {
                        if (typeof options.success == "function") options.success(this.responseText);
                    }
                } else {
                    if (typeof options.error == "function") options.error(this.responseText);
                }
            }
        };

        _xhr.onerror = function (result){
            if(this.status != 200){
                if (typeof options.error == "function") options.error(this.responseText);
            }
        }

        _xhr.onreadystatechange = function (result) {
            if(this.status != 200){
                if (typeof options.error == "function") options.error(this.responseText);
            }
        }

        _xhr.ontimeout = function (e) {
            options.error("failed: time out");
            _xhr.abort();
        }

        _xhr.onabort = function (e) {
            options.error("failed: abort");
        }

        _xhr.send(_sendstr);

        _xhr.onloadend = function () {
            _xhr = null;
        }
    }

    function formRequestData(data) {
        var _sendstr = null;
        if (data) {
            _sendstr = '';
            for (var i in data) {
                _sendstr += (_sendstr ? '&' : '') + i + '=' + encodeURIComponent(data[i]);
            }
        }
        return _sendstr
    }

    function getHeader()
    {
        var header = {
            "Accept": "*/*",
            "X-API-DATE": Math.floor((Date.now()/1000)).toString(),
            // "X-ACSDK-VER": "0.22.0",
            "Content-Type": "application/json",
            "X-API-ID": CISAppConfig.GetAppId(),
            "X-API-SIG": CISAppConfig.GetAppSig(),
        }
        //TestFlight header
        if(CISAppConfig.IsTestFlight()) {
            header = Object.assign(header, {"X-CIS-TESTENV": "TestFlight"})
        }
        return header
    }
}();