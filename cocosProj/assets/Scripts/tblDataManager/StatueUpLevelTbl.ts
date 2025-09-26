import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class StatueUpLevelTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**等级*/
	public level :number;
	/**升级消耗金币*/
	public requireCoin :number;
	/**所需幸运物1*/
	public upgradeItems_1 :number[]=[];
	/**所需幸运物2*/
	public upgradeItems_2 :number[]=[];
	/**所需幸运物3*/
	public upgradeItems_3 :number[]=[];
	/**所需幸运物4*/
	public upgradeItems_4 :number[]=[];


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.level=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.requireCoin=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			
			var ss :string[] = strs[3].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.upgradeItems_1.push(parseInt(ss[i]));
			}
		}
		
		if(str[4]!=null)
		{
			
			var ss :string[] = strs[4].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.upgradeItems_2.push(parseInt(ss[i]));
			}
		}
		
		if(str[5]!=null)
		{
			
			var ss :string[] = strs[5].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.upgradeItems_3.push(parseInt(ss[i]));
			}
		}
		
		if(str[6]!=null)
		{
			
			var ss :string[] = strs[6].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.upgradeItems_4.push(parseInt(ss[i]));
			}
		}
	}


	public create():StatueUpLevelTbl
	{
		return new StatueUpLevelTbl();
	}
}