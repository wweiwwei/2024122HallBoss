import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class FirstpackageTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**天数*/
	public Day :number;
	/**物品ID*/
	public Material :number[]=[];
	/**金币数量*/
	public Coin :number;
	/**钻石数量*/
	public Diamond :number;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.Day=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			
			var ss :string[] = strs[2].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.Material.push(parseInt(ss[i]));
			}
		}
		
		if(str[3]!=null)
		{
			this.Coin=parseInt(strs[3]);
		}
		
		if(str[4]!=null)
		{
			this.Diamond=parseInt(strs[4]);
		}
	}


	public create():FirstpackageTbl
	{
		return new FirstpackageTbl();
	}
}