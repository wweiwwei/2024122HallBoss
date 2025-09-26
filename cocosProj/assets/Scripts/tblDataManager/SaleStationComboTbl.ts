import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class SaleStationComboTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**主键，不可修改*/
	public id :number;
	/**套餐名称*/
	public name :string;
	/**套餐名称*/
	public text :string;
	/**套餐类型*/
	public type :number;
	/**解锁称号*/
	public unlockLevel :number;
	/**菜谱*/
	public formulas :number[]=[];
	/**前置套餐*/
	public unlockRequire :number[]=[];
	/**解锁消耗*/
	public unlockCost :number[]=[];
	/**经验值需求*/
	public expRequire :string;
	/**套餐金币Buff*/
	public coinBuff :string;
	/**套餐奖杯Buff*/
	public trophyBuff :string;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.name=strs[1];
		}
		
		if(str[2]!=null)
		{
			this.text=strs[2];
		}
		
		if(str[3]!=null)
		{
			this.type=parseInt(strs[3]);
		}
		
		if(str[4]!=null)
		{
			this.unlockLevel=parseInt(strs[4]);
		}
		
		if(str[5]!=null)
		{
			
			var ss :string[] = strs[5].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.formulas.push(parseInt(ss[i]));
			}
		}
		
		if(str[6]!=null)
		{
			
			var ss :string[] = strs[6].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.unlockRequire.push(parseInt(ss[i]));
			}
		}
		
		if(str[7]!=null)
		{
			
			var ss :string[] = strs[7].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.unlockCost.push(parseInt(ss[i]));
			}
		}
		
		if(str[8]!=null)
		{
			this.expRequire=strs[8];
		}
		
		if(str[9]!=null)
		{
			this.coinBuff=strs[9];
		}
		
		if(str[10]!=null)
		{
			this.trophyBuff=strs[10];
		}
	}


	public create():SaleStationComboTbl
	{
		return new SaleStationComboTbl();
	}
}