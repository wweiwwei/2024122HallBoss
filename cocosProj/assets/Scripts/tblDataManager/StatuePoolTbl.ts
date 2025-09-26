import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class StatuePoolTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**Id*/
	public id :number;
	/**卡池物品*/
	public Item :number[]=[];
	/**出现权重*/
	public ApearWeight :number;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			
			var ss :string[] = strs[1].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Item.push(parseInt(ss[i]));
			}
		}
		
		if(str[2]!=null)
		{
			this.ApearWeight=parseInt(strs[2]);
		}
	}


	public create():StatuePoolTbl
	{
		return new StatuePoolTbl();
	}
}