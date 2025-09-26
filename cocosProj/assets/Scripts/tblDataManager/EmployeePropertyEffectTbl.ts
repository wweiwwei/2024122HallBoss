import { ConfigBase } from '../ConfigBase';
//Auto Generate File, Do NOT Modify!!!!!!!!!!!!!!!
export class EmployeePropertyEffectTbl extends ConfigBase{
	public constructor() {
		super();
	}
	/**Id*/
	public id :number;
	/**分段点*/
	public section :number;
	/**材料建筑最大容量*/
	public facilityCapacity :number;
	/**探险收获*/
	public exploreProduce :number;
	/**材料建筑双倍产出*/
	public facilityCrit :number;
	/**生产建筑双倍产出*/
	public makeCrit :number;
	/**探险特殊道具获取概率*/
	public exploreProbability :number;
	/**材料生产效率*/
	public facilityTimeReduce :number;
	/**食物制作时间减少*/
	public makeTimeReduce :number;
	/**探险耗时*/
	public exploreTimeReduce :number;


	public init(str :string):void
	{
		var strs :string[] =str.split("	");
		
		if(str[0]!=null)
		{
			this.id=parseInt(strs[0]);
		}
		
		if(str[1]!=null)
		{
			this.section=parseInt(strs[1]);
		}
		
		if(str[2]!=null)
		{
			this.facilityCapacity=parseInt(strs[2]);
		}
		
		if(str[3]!=null)
		{
			this.exploreProduce=parseInt(strs[3]);
		}
		
		if(str[4]!=null)
		{
			this.facilityCrit=parseInt(strs[4]);
		}
		
		if(str[5]!=null)
		{
			this.makeCrit=parseInt(strs[5]);
		}
		
		if(str[6]!=null)
		{
			this.exploreProbability=parseInt(strs[6]);
		}
		
		if(str[7]!=null)
		{
			this.facilityTimeReduce=parseInt(strs[7]);
		}
		
		if(str[8]!=null)
		{
			this.makeTimeReduce=parseInt(strs[8]);
		}
		
		if(str[9]!=null)
		{
			this.exploreTimeReduce=parseInt(strs[9]);
		}
	}


	public create():EmployeePropertyEffectTbl
	{
		return new EmployeePropertyEffectTbl();
	}
}