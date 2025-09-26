import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class ReShopTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**对应的礼包Id*/
	public Package :number;
	/**天数*/
	public Day :number;
	/**奖励物品*/
	public Items :number[]=[];
	/**天数文本*/
	public DayText :string;
	/**天数文本*/
	public text :string;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.Package=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.Day=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			
			var ss :string[] = strs[3].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Items.push(parseInt(ss[i]));
			}
		}
		
		if(str[4]!=null)
		{
			this.DayText=strs[4];
		}
		
		if(str[5]!=null)
		{
			this.text=strs[5];
		}
	}


	public create():ReShopTbl
	{
		return new ReShopTbl();
	}
}