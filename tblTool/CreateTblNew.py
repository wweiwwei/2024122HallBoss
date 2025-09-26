# coding=utf-8
import os
import json
import xlrd
import sys
import string

temfiles = ".\\tem\\"
copytsfiles = "..\\cocosProj\\assets\\Scripts\\tblDataManager\\"
copytxtfiles = "..\\cocosProj\\assets\\resources\\Table\\"

reload(sys)

sys.setdefaultencoding('utf-8')
##print sys.stdout.encoding

rootdir = '..\\马甲包表格\\'
outfiles = ".\\tablefiles\\"
nodir = ["前端不读", "不用导"]

rootdir = unicode(rootdir, "utf8")
outfiles = outfiles.decode('utf8').encode('GBK')
##outfiles=unicode(outfiles , "utf8")
print "start"

os.system("rd /s/q "+outfiles)
os.system("mkdir "+outfiles)

outfiles = outfiles.decode('GBK').encode('utf8')


def listFiles(paths):
    print "test:"+paths
    list = os.listdir(paths)
    for i in range(0, len(list)):
        path = os.path.join(paths, list[i])
        if os.path.isfile(path):
            ##doFile( path)
            print "tbl:"+path
            doxlsx(path)
        else:
            listFiles(path)


def isCreate(path):
    for i in range(0, len(nodir)):
        if path.find(nodir[i]) >= 0:
            return False
    return True


def doxlsx(path):
    if isCreate(path) == False:
        return
    if path.endswith(".xlsx") == False:
        return
    if getname(path).startswith("~$"):
        return
    book = xlrd.open_workbook(path)
    ##print book.nsheets
    nsheets = book.nsheets
    for n in range(nsheets):

        sheet0 = book.sheet_by_index(n)
        #print "1、",sheet0
        filename = sheet0.name
        ##print filename
        if filename.find("(") < 0:
            continue
        filename = outfiles + \
            filename[filename.find("(")+1:filename.find(")")]+".json.txt"
        print filename
        # continue
        nrows = sheet0.nrows
        ncols = sheet0.ncols  # 获取列总数
        titles = {}
        ##outfiles+ getname(path).replace(".xlsx",".json.txt");
        ##print str(sheet0.row_values(1))
        # for i in range(nrows):
        ##print str(sheet0.row_values(i)).replace('u\'','\'').decode("unicode-escape")
        tbl = ""
        for i in range(ncols):
            ss = sheet0.cell_value(2, i)
            if ss.find("-0") >= 0 or ss.find("-1") >= 0:
                titles[i] = 0
            else:
                titles[i] = 1
        idSet = set()
        for i in range(nrows):
            # if i>0:
            print sheet0.cell_value(i, 1)
            if str(sheet0.cell_value(i, 1)).encode("utf8") != '':
                if tbl != "":
                    tbl = tbl+"\n"
                item = ""
                if((str(sheet0.cell_value(i, 0)).encode("utf8") != 'id') & (str(sheet0.cell_value(i, 0)).encode("utf8") in idSet)):
                    raise Exception(str(sheet0.cell_value(i, 0)).encode(
                        "utf8") + " id重复,中断打表".encode("gbk"))
                idSet.add(str(sheet0.cell_value(i, 0)).encode("utf8"))
                for j in range(ncols):
                    if titles[j] == 1:

                        if item == "":
                            if getValue(sheet0.cell_value(i, j), sheet0.cell(i, j).ctype) == "":
                                item = "\"\""
                            else:
                                item = item + \
                                    getValue(sheet0.cell_value(i, j),
                                             sheet0.cell(i, j).ctype)
                        else:
                            ##print "i:"+str(i) +" j:"+str(j)
                            item = item + "\t" + \
                                getValue(sheet0.cell(i, j).value,
                                         sheet0.cell(i, j).ctype)
                print str(sheet0.row_values(i)).replace(
                    'u\'', '\'').decode("unicode-escape")
                tbl = tbl + item

        file = open(filename, "wb")
        file.write(tbl)
        file.close()
        ##ss = str(sheet0.row_values(1)).replace('u\'','\'').decode("unicode-escape")


def getValue(val, type):
    if type == 2:
        return str(int(val))
    else:
        # if( str(val).find("\n")>=0):
        ##print "回车："+val
        # os.system('pause')
        return str(val).replace("\n", "")


def getname(path):
    while(path.find("\\") >= 0):
        path = path[path.find("\\")+1:]
    return path


try:
    listFiles(rootdir)
    os.system("rd /s/q "+temfiles)
    os.system("del "+outfiles+"*.bak")
    ret = os.system("TableTool.exe	"+outfiles+"\t"+temfiles)
    if ret == 0:
        os.system("del "+copytxtfiles+"*.txt")
        os.system("copy /y "+outfiles+"\\*.txt "+copytxtfiles+"\\*.txt")
        os.system("copy /y "+temfiles+"\\*.ts "+copytsfiles+"\\*.ts")
        os.system("rd /s/q "+temfiles)
        print "Generated success!!"
    else:
        os.system("rd /s/q "+temfiles)
except ZeroDivisionError, e:
    print e.message
except Exception, e:
    print e.message
os.system('pause')
