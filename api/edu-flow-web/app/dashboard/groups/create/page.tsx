'use client';

import { useRouter } from 'next/navigation';

import GroupForm from '@/components/groups/group-form';

import { groupService } from '@/services/group.service';

export default function CreateGroupPage() {
  const router = useRouter();

  const createGroup = async (body: any) => {
    await groupService.create(body);

    router.push('/dashboard/groups');
  };

  return (
    <GroupForm
      onSubmit={createGroup}
    />
  );
}