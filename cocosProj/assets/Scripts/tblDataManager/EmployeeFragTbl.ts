import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class EmployeeFragTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**品质*/
	public quality :number;
	/**等级*/
	public lv :number[]=[];
	/**碎片数量*/
	public require :number[]=[];
	/**成长万分比*/
	public grow :number[]=[];
	/**告别返回的商业宝典数量*/
	public FragReturn :number;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.quality=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			
			var ss :string[] = strs[2].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.lv.push(parseInt(ss[i]));
			}
		}
		
		if(str[3]!=null)
		{
			
			var ss :string[] = strs[3].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.require.push(parseInt(ss[i]));
			}
		}
		
		if(str[4]!=null)
		{
			
			var ss :string[] = strs[4].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.grow.push(parseInt(ss[i]));
			}
		}
		
		if(str[5]!=null)
		{
			this.FragReturn=parseInt(strs[5]);
		}
	}


	public create():EmployeeFragTbl
	{
		return new EmployeeFragTbl();
	}
}