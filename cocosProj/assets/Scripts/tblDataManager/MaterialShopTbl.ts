import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class MaterialShopTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**id*/
	public id :number;
	/**材料ID*/
	public MaterialId :number;
	/**售价金币*/
	public MoneyPrice :number;
	/**售价钻石*/
	public DiamondPrice :number;
	/**刷新权重*/
	public Weight :number;
	/**刷新数量*/
	public CountRange :number[]=[];
	/**期望*/
	public qiwang :string;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.MaterialId=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.MoneyPrice=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			this.DiamondPrice=parseInt(strs[3]);
		}
		
		if(str[4]!=null)
		{
			this.Weight=parseInt(strs[4]);
		}
		
		if(str[5]!=null)
		{
			
			var ss :string[] = strs[5].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.CountRange.push(parseInt(ss[i]));
			}
		}
		
		if(str[6]!=null)
		{
			this.qiwang=strs[6];
		}
	}


	public create():MaterialShopTbl
	{
		return new MaterialShopTbl();
	}
}