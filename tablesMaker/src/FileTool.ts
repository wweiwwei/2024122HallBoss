import fs from 'fs';
import path from 'path';

export default class FileTool {
    static getAllFileByPostfix = (path: string, posFix: string) => {
        return fs.readdirSync(path).filter(s => s.endsWith(posFix));
    }

    static writeTabel = (path: string, tableName: string, datas: string[][]) => {
        fs.writeFileSync(path + tableName + ".txt",
            datas.map(row => row.join("\t")).join("\n"), "utf-8");
        console.log(`${tableName}.txt写入成功`);
    }

    static deleteDir = (targetPath: string) => {
        if (fs.existsSync(targetPath)) {
            console.log(`${targetPath}存在，开始删除`);
            const oriTxtfiles = fs.readdirSync(targetPath);
            oriTxtfiles.forEach(file => fs.rmSync(targetPath + file));
            fs.rmdirSync(targetPath);
            console.log(`${targetPath}删除成功`);
        } else {
            console.log(`${targetPath}不存在`);
        }
    }

    static mkDir = (targetPath: string) => {
        const exist = fs.existsSync(targetPath);
        if (exist) {
            console.log(`${targetPath}已经存在，无需创建`);
        } else {
            console.log(`创建${targetPath}`);
            fs.mkdirSync(targetPath);
            console.log(`${targetPath}创建成功`);
        }
    }

    static writeFile = (path: string, name: string, data: string) => {
        fs.writeFileSync(path + name, data, "utf-8");
        console.log(`${name}写入成功`);
    }

    static copyFile = (srcPath: string, tarPath: string) => {
        const rs = fs.createReadStream(srcPath)
        rs.on('error', function (err) {
            if (err) {
                console.log('read error', srcPath)
            }
        })

        const ws = fs.createWriteStream(tarPath)
        ws.on('error', function (err) {
            if (err) {
                console.log('write error', tarPath)
            }
        })
        ws.on('close', function (ex) {

        })

        rs.pipe(ws)
    }


    static copyFileDir = function (srcDir: string, tarDir: string) {
        const files = fs.readdirSync(srcDir);
        files.forEach((file) => {
            const srcPath = path.join(srcDir, file)
            const tarPath = path.join(tarDir, file)

            const stats = fs.statSync(srcPath);
            if (stats.isDirectory()) {
                console.log('mkdir', tarPath);
                fs.mkdirSync(tarPath);
                this.copyFileDir(srcPath, tarPath);
            } else {
                this.copyFile(srcPath, tarPath,)
            }
        });
    }
}