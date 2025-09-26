import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class EmployeeCollectionPointTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**不读*/
	public id :number;
	/**员工星级*/
	public star :number;
	/**点数获取（按品质）*/
	public point :number[]=[];


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.star=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			
			var ss :string[] = strs[2].split("|");
			for(var i=0;i<ss.length;i++)
			{
				this.point.push(parseInt(ss[i]));
			}
		}
	}


	public create():EmployeeCollectionPointTbl
	{
		return new EmployeeCollectionPointTbl();
	}
}