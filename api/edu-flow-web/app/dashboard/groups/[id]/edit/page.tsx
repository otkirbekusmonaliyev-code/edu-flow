'use client';

import {
  useEffect,
  useState,
} from 'react';

import {
  useParams,
  useRouter,
} from 'next/navigation';

import GroupForm from '@/components/groups/group-form';

import { groupService } from '@/services/group.service';

import {
  GroupFormData,
} from '@/lib/validations/group.schema';

export default function EditGroupPage() {
  const params = useParams();

  const router = useRouter();

  const [group, setGroup] =
    useState<GroupFormData>();

  useEffect(() => {
    const loadGroup = async () => {
      const data =
        await groupService.getById(
          params.id as string,
        );

      setGroup(data);
    };

    loadGroup();
  }, []);

  const updateGroup = async (
    body: GroupFormData,
  ) => {
    await groupService.update(
      params.id as string,
      body,
    );

    router.push(
      '/dashboard/groups',
    );
  };

  if (!group) {
    return <div>Loading...</div>;
  }

  return (
    <GroupForm
      defaultValues={group}
      onSubmit={updateGroup}
    />
  );
}