import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class SaleStationTechBuffTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**主键，可以修改*/
	public id :number;
	/**升级所需称号*/
	public unlockLevel :number;
	/**科技Id*/
	public techId :number;
	/**科技等级*/
	public techLv :number;
	/**科技升级需求变化返还*/
	public techLvConvert :number;
	/**解锁或升级需求*/
	public require :number[]=[];
	/**科技描述*/
	public desc :string;
	/**科技描述*/
	public text :string;
	/**科技Buff*/
	public techBuff :number[]=[];
	/**解锁套餐*/
	public unlockCombo :number;
	/**解锁可放入套餐的菜品*/
	public unlockFormulaInCombo :number[]=[];
	/**解锁套餐等级上限*/
	public unlockComboLvLimit :number;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.unlockLevel=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.techId=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			this.techLv=parseInt(strs[3]);
		}
		
		if(str[4]!=null)
		{
			this.techLvConvert=parseInt(strs[4]);
		}
		
		if(str[5]!=null)
		{
			
			var ss :string[] = strs[5].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.require.push(parseInt(ss[i]));
			}
		}
		
		if(str[6]!=null)
		{
			this.desc=strs[6];
		}
		
		if(str[7]!=null)
		{
			this.text=strs[7];
		}
		
		if(str[8]!=null)
		{
			
			var ss :string[] = strs[8].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.techBuff.push(parseInt(ss[i]));
			}
		}
		
		if(str[9]!=null)
		{
			this.unlockCombo=parseInt(strs[9]);
		}
		
		if(str[10]!=null)
		{
			
			var ss :string[] = strs[10].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.unlockFormulaInCombo.push(parseInt(ss[i]));
			}
		}
		
		if(str[11]!=null)
		{
			this.unlockComboLvLimit=parseInt(strs[11]);
		}
	}


	public create():SaleStationTechBuffTbl
	{
		return new SaleStationTechBuffTbl();
	}
}