import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class CatVendorAwardTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**Id*/
	public id :number;
	/**权重*/
	public weight :number;
	/**奖励*/
	public award :number[]=[];
	/**位置(0位第一位)*/
	public posIndex :number;
	/**库存数量*/
	public count :number;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.weight=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			
			var ss :string[] = strs[2].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.award.push(parseInt(ss[i]));
			}
		}
		
		if(str[3]!=null)
		{
			this.posIndex=parseInt(strs[3]);
		}
		
		if(str[4]!=null)
		{
			this.count=parseInt(strs[4]);
		}
	}


	public create():CatVendorAwardTbl
	{
		return new CatVendorAwardTbl();
	}
}