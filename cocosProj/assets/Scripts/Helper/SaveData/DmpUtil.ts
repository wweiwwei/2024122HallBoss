import diff_match_patch = require('./diff_match_patch_uncompressed');

const dmp = new diff_match_patch();

const DmpUtil = {
    getPatch: (oldText: string, newText: string) => {
        const ms_start = Date.now();
        const diff = dmp.diff_main(oldText, newText, true);
        if (diff.length > 2) {
            dmp.diff_cleanupSemantic(diff);
        }
        const patch_list = dmp.patch_make(oldText, newText, diff);
        const patch_text: string = dmp.patch_toText(patch_list);
        const ms_end = Date.now();
        console.log("generate patch time: " + (ms_end - ms_start) + "ms");
        return patch_text;
    },
    applyPatch: (oldText: string, patch: string) => {
        const patches = dmp.patch_fromText(patch);
        const ms_start = Date.now();
        const results = dmp.patch_apply(patches, oldText);
        const ms_end = Date.now();
        console.log("patch time cost: " + (ms_end - ms_start) + "ms");
        const finalText: string = results[0];
        const applyRes = results[1];
        console.log(results);
        return finalText;
    },
}

export default DmpUtil;