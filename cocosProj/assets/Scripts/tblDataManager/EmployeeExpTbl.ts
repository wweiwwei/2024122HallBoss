import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class EmployeeExpTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**ID*/
	public id :number;
	/**等级*/
	public level :number;
	/**所需经验*/
	public expRequire :number;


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
			this.expRequire=parseInt(strs[2]);
		}
	}


	public create():EmployeeExpTbl
	{
		return new EmployeeExpTbl();
	}
}