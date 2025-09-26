import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class EmployeeGetTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**奖励*/
	public Reward :number[]=[];
	/**招次数*/
	public Count :number;
	/**名称*/
	public Name :string;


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
				this.Reward.push(parseInt(ss[i]));
			}
		}
		
		if(str[2]!=null)
		{
			this.Count=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			this.Name=strs[3];
		}
	}


	public create():EmployeeGetTbl
	{
		return new EmployeeGetTbl();
	}
}