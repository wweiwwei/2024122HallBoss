import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class SaleStationComboBuffTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**主键，可以修改*/
	public id :number;
	/**套餐Id*/
	public comboId :number;
	/**套餐等级*/
	public comboLv :number;
	/**升级经验值需求*/
	public expRequire :number;
	/**套餐Buff*/
	public comboBuff :number[]=[];


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.comboId=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.comboLv=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			this.expRequire=parseInt(strs[3]);
		}
		
		if(str[4]!=null)
		{
			
			var ss :string[] = strs[4].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.comboBuff.push(parseInt(ss[i]));
			}
		}
	}


	public create():SaleStationComboBuffTbl
	{
		return new SaleStationComboBuffTbl();
	}
}